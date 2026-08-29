const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Leave = require('../models/Leave');
const AuditLog = require('../models/AuditLog');
const Settings = require('../models/Settings');
const Notification = require('../models/Notification');
const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

const normalizeDate = (dateString) => {
  const date = new Date(dateString);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

const markAttendance = async (userId, data) => {
  const normalizedDate = normalizeDate(data.date);
  let facultyId = null;
  const faculty = await Faculty.findOne({ userId });
  if (faculty) {
    facultyId = faculty._id;
  } else {
    throw new ApiError(403, 'User is not associated with a Faculty profile');
  }

  const existingSession = await Attendance.findOne({
    classId: data.classId,
    subjectId: data.subjectId,
    date: normalizedDate,
    period: data.period,
    isDeleted: false,
    isArchived: false
  });

  if (existingSession) {
    throw new ApiError(409, `Attendance session already exists for this class, subject, date, and period.`);
  }

  // Check for approved leaves for these students on this date
  const leaves = await Leave.find({
    status: 'approved',
    startDate: { $lte: normalizedDate },
    endDate: { $gte: normalizedDate }
  });

  const leaveStudentIds = leaves.map(l => l.studentId.toString());

  const processedRecords = data.attendanceRecords.map(record => {
    if (leaveStudentIds.includes(record.studentId.toString())) {
      return { ...record, status: 'on_leave', remarks: 'Auto-marked: On Leave' };
    }
    return record;
  });

  const attendance = await Attendance.create({
    classId: data.classId,
    subjectId: data.subjectId,
    facultyId,
    date: normalizedDate,
    period: data.period,
    academicYear: data.academicYear,
    attendanceRecords: processedRecords,
    status: 'SUBMITTED'
  });

  // Audit Log
  await AuditLog.create({
    userId,
    action: 'CREATE',
    resource: 'Attendance',
    resourceId: attendance._id,
    newData: attendance.toObject()
  });

  // Trigger background caching update for all students in the session
  updateStudentAnalyticsCache(processedRecords.map(r => r.studentId)).catch(console.error);

  return attendance;
};

const calculateAttendancePercentage = async (studentId) => {
  const stats = await Attendance.aggregate([
    { $match: { isDeleted: false, isArchived: false } },
    { $unwind: '$attendanceRecords' },
    { $match: { 'attendanceRecords.studentId': new mongoose.Types.ObjectId(studentId) } },
    {
      $group: {
        _id: '$subjectId',
        totalClasses: { $sum: { $cond: [{ $eq: ['$attendanceRecords.status', 'on_leave'] }, 0, 1] } }, // on_leave doesn't count as total classes conducted for the student typically, or you can count it. Let's count it as 0 to be fair.
        present: { $sum: { $cond: [{ $in: ['$attendanceRecords.status', ['present', 'late']] }, 1, 0] } },
        absent: { $sum: { $cond: [{ $eq: ['$attendanceRecords.status', 'absent'] }, 1, 0] } }
      }
    }
  ]);

  let totalConducted = 0;
  let totalPresent = 0;
  const subjects = [];

  stats.forEach(stat => {
    totalConducted += stat.totalClasses;
    totalPresent += stat.present;
    subjects.push({
      subjectId: stat._id,
      totalClasses: stat.totalClasses,
      present: stat.present,
      absent: stat.absent,
      percentage: stat.totalClasses > 0 ? Math.round((stat.present / stat.totalClasses) * 100) : 0
    });
  });

  const overallPercentage = totalConducted > 0 ? Math.round((totalPresent / totalConducted) * 100) : 0;
  
  // Dynamic risk calculation
  let riskLevel = 'Safe';
  if (overallPercentage < 65) riskLevel = 'Critical';
  else if (overallPercentage < 75) riskLevel = 'Warning';

  return { overallPercentage, totalConducted, totalPresent, riskLevel, subjects };
};

const calculateStreaks = async (studentId) => {
  const records = await Attendance.aggregate([
    { $match: { isDeleted: false, isArchived: false } },
    { $unwind: '$attendanceRecords' },
    { $match: { 'attendanceRecords.studentId': new mongoose.Types.ObjectId(studentId) } },
    { $sort: { date: 1 } },
    { $project: { date: 1, status: '$attendanceRecords.status' } }
  ]);

  let currentStreak = 0;
  let longestStreak = 0;

  for (let record of records) {
    if (['present', 'late'].includes(record.status)) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else if (record.status === 'absent') {
      currentStreak = 0;
    }
    // on_leave and excused might not break the streak or increment it. We do nothing.
  }

  return { currentStreak, longestStreak };
};

const updateStudentAnalyticsCache = async (studentIds) => {
  // Get settings to check minimum percentage
  let settings = await Settings.findOne();
  const minPercentage = settings ? settings.minimumAttendancePercentage : 75;

  for (const studentId of studentIds) {
    const stats = await calculateAttendancePercentage(studentId);
    const streaks = await calculateStreaks(studentId);
    
    const student = await Student.findByIdAndUpdate(studentId, {
      overallAttendancePercentage: stats.overallPercentage,
      currentStreak: streaks.currentStreak,
      longestStreak: streaks.longestStreak
    }, { new: true });

    // Low Attendance Alert Notification
    if (stats.overallPercentage > 0 && stats.overallPercentage < minPercentage) {
      // Create notification only if we haven't recently created one
      // Checking for existing unread alert to avoid spam
      const existingAlert = await Notification.findOne({
        userId: student.userId,
        type: 'ALERT',
        isRead: false
      });

      if (!existingAlert) {
        await Notification.create({
          userId: student.userId,
          title: 'Low Attendance Alert',
          message: `Your overall attendance has fallen to ${stats.overallPercentage}%, which is below the required ${minPercentage}%.`,
          type: 'ALERT'
        });
      }
    }
  }
};

const getStudentTimeline = async (studentId, startDate, endDate) => {
  const matchObj = { 
    'attendanceRecords.studentId': new mongoose.Types.ObjectId(studentId),
    isDeleted: false,
    isArchived: false
  };
  
  if (startDate || endDate) {
    matchObj.date = {};
    if (startDate) matchObj.date.$gte = new Date(startDate);
    if (endDate) matchObj.date.$lte = new Date(endDate);
  }

  return Attendance.aggregate([
    { $match: { isDeleted: false, isArchived: false } },
    { $unwind: '$attendanceRecords' },
    { $match: matchObj },
    { $sort: { date: -1 } },
    {
      $project: {
        date: 1,
        period: 1,
        subjectId: 1,
        status: '$attendanceRecords.status',
        remarks: '$attendanceRecords.remarks'
      }
    }
  ]);
};

module.exports = {
  markAttendance,
  calculateAttendancePercentage,
  calculateStreaks,
  getStudentTimeline,
  updateStudentAnalyticsCache
};
