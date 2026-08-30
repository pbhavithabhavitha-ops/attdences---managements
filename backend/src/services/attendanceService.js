const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Leave = require('../models/Leave');
const AuditLog = require('../models/AuditLog');
const Settings = require('../models/Settings');
const Notification = require('../models/Notification');
const { getDB } = require('../config/db');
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
    facultyId = faculty.id;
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
    resourceId: attendance.id,
    newData: attendance
  });

  // Trigger background caching update for all students in the session
  updateStudentAnalyticsCache(processedRecords.map(r => r.studentId)).catch(console.error);

  return attendance;
};

const calculateAttendancePercentage = async (studentId) => {
  const db = getDB();
  const stmt = db.prepare(`
    SELECT 
      s.subjectId,
      SUM(CASE WHEN r.status = 'on_leave' THEN 0 ELSE 1 END) as totalClasses,
      SUM(CASE WHEN r.status IN ('present', 'late') THEN 1 ELSE 0 END) as present,
      SUM(CASE WHEN r.status = 'absent' THEN 1 ELSE 0 END) as absent
    FROM attendance_records r
    JOIN attendance_sessions s ON r.sessionId = s.id
    WHERE r.studentId = ? AND s.isDeleted = 0 AND s.isArchived = 0
    GROUP BY s.subjectId
  `);
  
  const stats = stmt.all(studentId);

  let totalConducted = 0;
  let totalPresent = 0;
  const subjects = [];

  stats.forEach(stat => {
    totalConducted += stat.totalClasses;
    totalPresent += stat.present;
    subjects.push({
      subjectId: stat.subjectId,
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
  const db = getDB();
  const stmt = db.prepare(`
    SELECT s.date, r.status
    FROM attendance_records r
    JOIN attendance_sessions s ON r.sessionId = s.id
    WHERE r.studentId = ? AND s.isDeleted = 0 AND s.isArchived = 0
    ORDER BY s.date ASC
  `);
  
  const records = stmt.all(studentId);

  let currentStreak = 0;
  let longestStreak = 0;

  for (let record of records) {
    if (['present', 'late'].includes(record.status)) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else if (record.status === 'absent') {
      currentStreak = 0;
    }
  }

  return { currentStreak, longestStreak };
};

const updateStudentAnalyticsCache = async (studentIds) => {
  let settings = await Settings.findOne({});
  const minPercentage = settings ? settings.minimumAttendancePercentage : 75;

  for (const studentId of studentIds) {
    const stats = await calculateAttendancePercentage(studentId);
    const streaks = await calculateStreaks(studentId);
    
    const student = await Student.findByIdAndUpdate(studentId, {
      overallAttendancePercentage: stats.overallPercentage,
      currentStreak: streaks.currentStreak,
      longestStreak: streaks.longestStreak
    });

    if (student && stats.overallPercentage > 0 && stats.overallPercentage < minPercentage) {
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
  const db = getDB();
  let sql = `
    SELECT s.date, s.period, s.subjectId, r.status, r.remarks
    FROM attendance_records r
    JOIN attendance_sessions s ON r.sessionId = s.id
    WHERE r.studentId = ? AND s.isDeleted = 0 AND s.isArchived = 0
  `;
  const params = [studentId];

  if (startDate) {
    sql += ' AND s.date >= ?';
    params.push(new Date(startDate).toISOString());
  }
  if (endDate) {
    sql += ' AND s.date <= ?';
    params.push(new Date(endDate).toISOString());
  }

  sql += ' ORDER BY s.date DESC';

  const stmt = db.prepare(sql);
  return stmt.all(...params);
};

module.exports = {
  markAttendance,
  calculateAttendancePercentage,
  calculateStreaks,
  getStudentTimeline,
  updateStudentAnalyticsCache
};
