const asyncHandler = require('../utils/asyncHandler');
const attendanceService = require('../services/attendanceService');
const { getDB } = require('../config/db');

const getRiskReport = asyncHandler(async (req, res) => {
  const db = getDB();
  const students = db.prepare(`
    SELECT s.*, u.name as userName, u.email as userEmail, u.profileImage
    FROM students s
    JOIN users u ON s.userId = u.id
  `).all();

  const report = {
    safe: [],
    warning: [],
    critical: []
  };

  students.forEach(student => {
    const pct = student.overallAttendancePercentage || 0;
    const data = {
      studentId: student.id,
      name: student.userName,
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
  const db = getDB();

  // 1. Most absent and Highest attendance students
  const topStudents = db.prepare(`
    SELECT s.userId, s.rollNumber, s.overallAttendancePercentage, u.name as userName
    FROM students s
    JOIN users u ON s.userId = u.id
    ORDER BY s.overallAttendancePercentage DESC
    LIMIT 5
  `).all().map(s => ({ ...s, userId: { name: s.userName, _id: s.userId } }));

  const bottomStudents = db.prepare(`
    SELECT s.userId, s.rollNumber, s.overallAttendancePercentage, u.name as userName
    FROM students s
    JOIN users u ON s.userId = u.id
    ORDER BY s.overallAttendancePercentage ASC
    LIMIT 5
  `).all().map(s => ({ ...s, userId: { name: s.userName, _id: s.userId } }));

  // 2. Frequently missed subjects
  const subjectStats = db.prepare(`
    SELECT 
      sess.subjectId,
      sub.name as subjectName,
      sub.subjectCode,
      COUNT(r.id) as totalRecords,
      SUM(CASE WHEN r.status = 'absent' THEN 1 ELSE 0 END) as absentCount
    FROM attendance_records r
    JOIN attendance_sessions sess ON r.sessionId = sess.id
    JOIN subjects sub ON sess.subjectId = sub.id
    WHERE sess.isDeleted = 0 AND sess.isArchived = 0
    GROUP BY sess.subjectId
  `).all().map(stat => ({
    subjectId: { _id: stat.subjectId, name: stat.subjectName, subjectCode: stat.subjectCode },
    missPercentage: stat.totalRecords > 0 ? (stat.absentCount / stat.totalRecords) * 100 : 0
  })).sort((a, b) => b.missPercentage - a.missPercentage).slice(0, 5);

  // 3. Class attendance averages
  const classStats = db.prepare(`
    SELECT 
      sess.classId,
      c.name as className,
      c.semester,
      COUNT(r.id) as totalRecords,
      SUM(CASE WHEN r.status IN ('present', 'late') THEN 1 ELSE 0 END) as presentCount
    FROM attendance_records r
    JOIN attendance_sessions sess ON r.sessionId = sess.id
    JOIN classes c ON sess.classId = c.id
    WHERE sess.isDeleted = 0 AND sess.isArchived = 0
    GROUP BY sess.classId
  `).all().map(stat => ({
    classId: { _id: stat.classId, name: stat.className, semester: stat.semester },
    averageAttendance: stat.totalRecords > 0 ? (stat.presentCount / stat.totalRecords) * 100 : 0
  }));

  res.status(200).json({
    success: true,
    data: {
      highestAttendance: topStudents,
      mostAbsent: bottomStudents,
      frequentlyMissedSubjects: subjectStats,
      classAverages: classStats
    }
  });
});

module.exports = {
  getRiskReport,
  getStudentTimeline,
  getSmartInsights
};
