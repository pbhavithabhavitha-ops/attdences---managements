const asyncHandler = require('../utils/asyncHandler');
const attendanceService = require('../services/attendanceService');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const ApiError = require('../utils/ApiError');

const getRiskReport = asyncHandler(async (req, res) => {
  // Use the cached fields in the Student model for very fast risk reports across all students
  const students = await Student.find({})
    .populate('userId', 'name email profileImage')
    .lean();

  const report = {
    safe: [],
    warning: [],
    critical: []
  };

  students.forEach(student => {
    const pct = student.overallAttendancePercentage || 0;
    const data = {
      studentId: student._id,
      name: student.userId?.name,
      rollNumber: student.rollNumber,
      percentage: pct,
      currentStreak: student.currentStreak || 0
    };

    if (pct < 65) report.critical.push(data);
    else if (pct < 75) report.warning.push(data);
    else report.safe.push(data);
  });

  res.status(200).json({
    success: true,
    data: report
  });
});

const getStudentTimeline = asyncHandler(async (req, res) => {
  const { studentId } = req.params;
  const { startDate, endDate } = req.query;

  const timeline = await attendanceService.getStudentTimeline(studentId, startDate, endDate);
  
  res.status(200).json({
    success: true,
    data: timeline
  });
});

const getSmartInsights = asyncHandler(async (req, res) => {
  // 1. Most absent and Highest attendance students (using cached fields for speed)
  const topStudents = await Student.find({})
    .sort({ overallAttendancePercentage: -1 })
    .limit(5)
    .populate('userId', 'name')
    .select('userId rollNumber overallAttendancePercentage');

  const bottomStudents = await Student.find({})
    .sort({ overallAttendancePercentage: 1 })
    .limit(5)
    .populate('userId', 'name')
    .select('userId rollNumber overallAttendancePercentage');

  // 2. Frequently missed subjects
  const subjectStats = await Attendance.aggregate([
    { $match: { isDeleted: false, isArchived: false } },
    { $unwind: '$attendanceRecords' },
    {
      $group: {
        _id: '$subjectId',
        totalRecords: { $sum: 1 },
        absentCount: { $sum: { $cond: [{ $eq: ['$attendanceRecords.status', 'absent'] }, 1, 0] } }
      }
    },
    {
      $project: {
        subjectId: '$_id',
        missPercentage: { 
          $cond: [
            { $gt: ['$totalRecords', 0] },
            { $multiply: [{ $divide: ['$absentCount', '$totalRecords'] }, 100] },
            0
          ]
        }
      }
    },
    { $sort: { missPercentage: -1 } },
    { $limit: 5 }
  ]);

  // Populate subject names
  const Subject = require('../models/Subject');
  const populatedSubjectStats = await Subject.populate(subjectStats, { path: 'subjectId', select: 'name subjectCode' });

  // 3. Class attendance averages
  const classStats = await Attendance.aggregate([
    { $match: { isDeleted: false, isArchived: false } },
    { $unwind: '$attendanceRecords' },
    {
      $group: {
        _id: '$classId',
        totalRecords: { $sum: 1 },
        presentCount: { $sum: { $cond: [{ $in: ['$attendanceRecords.status', ['present', 'late']] }, 1, 0] } }
      }
    },
    {
      $project: {
        classId: '$_id',
        averageAttendance: { 
          $cond: [
            { $gt: ['$totalRecords', 0] },
            { $multiply: [{ $divide: ['$presentCount', '$totalRecords'] }, 100] },
            0
          ]
        }
      }
    }
  ]);

  const ClassModel = require('../models/Class');
  const populatedClassStats = await ClassModel.populate(classStats, { path: 'classId', select: 'name semester' });

  res.status(200).json({
    success: true,
    data: {
      highestAttendance: topStudents,
      mostAbsent: bottomStudents,
      frequentlyMissedSubjects: populatedSubjectStats,
      classAverages: populatedClassStats
    }
  });
});

module.exports = {
  getRiskReport,
  getStudentTimeline,
  getSmartInsights
};
