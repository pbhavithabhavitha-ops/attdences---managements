const asyncHandler = require('../utils/asyncHandler');
const attendanceService = require('../services/attendanceService');
const Attendance = require('../models/Attendance');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const { getPaginationOptions, formatPaginatedResponse } = require('../utils/pagination');
const { getDB } = require('../config/db');

// @desc    Mark attendance
// @route   POST /api/v1/attendance
// @access  Private (Admin/Faculty)
const markAttendance = asyncHandler(async (req, res) => {
  const result = await attendanceService.markAttendance(req.user.id || req.user._id, req.body);
  res.status(201).json({ success: true, data: result });
});

// @desc    Update attendance session
// @route   PATCH /api/v1/attendance/:id
// @access  Private (Admin/Faculty)
const updateAttendance = asyncHandler(async (req, res) => {
  // Find existing session
  const session = await Attendance.findById(req.params.id);
  if (!session || session.isDeleted) {
    throw new ApiError(404, 'Attendance session not found');
  }

  const previousData = { ...session };
  
  const updatedSession = await Attendance.findByIdAndUpdate(req.params.id, {
    attendanceRecords: req.body.attendanceRecords
  });

  await AuditLog.create({
    userId: req.user.id || req.user._id,
    action: 'UPDATE',
    resource: 'Attendance',
    resourceId: session.id,
    previousData: JSON.stringify(previousData),
    newData: JSON.stringify(updatedSession)
  });

  // Re-evaluate analytics
  attendanceService.updateStudentAnalyticsCache(req.body.attendanceRecords.map(r => r.studentId)).catch(console.error);

  res.status(200).json({ success: true, data: updatedSession });
});

// @desc    Get attendance session by ID
// @route   GET /api/v1/attendance/:id
// @access  Private
const getAttendanceById = asyncHandler(async (req, res) => {
  const session = await Attendance.findById(req.params.id);
  if (!session || session.isDeleted) {
    throw new ApiError(404, 'Attendance session not found');
  }

  const db = getDB();
  const c = db.prepare('SELECT name FROM classes WHERE id = ?').get(session.classId);
  const s = db.prepare('SELECT name FROM subjects WHERE id = ?').get(session.subjectId);
  const f = db.prepare('SELECT designation FROM faculties WHERE id = ?').get(session.facultyId);

  const populatedSession = {
    ...session,
    _id: session.id,
    classId: c ? { _id: session.classId, name: c.name } : session.classId,
    subjectId: s ? { _id: session.subjectId, name: s.name } : session.subjectId,
    facultyId: f ? { _id: session.facultyId, designation: f.designation } : session.facultyId,
  };

  // Populate students in records
  const studentStmt = db.prepare('SELECT studentId, rollNumber FROM students WHERE id = ?');
  populatedSession.attendanceRecords = session.attendanceRecords.map(r => {
    const student = studentStmt.get(r.studentId);
    return {
      ...r,
      studentId: student ? { _id: r.studentId, studentId: student.studentId, rollNumber: student.rollNumber } : r.studentId
    };
  });

  res.status(200).json({ success: true, data: populatedSession });
});

// @desc    Get student attendance stats
// @route   GET /api/v1/attendance/student/:studentId
// @access  Private
const getStudentAttendance = asyncHandler(async (req, res) => {
  const stats = await attendanceService.calculateAttendancePercentage(req.params.studentId);
  res.status(200).json({ success: true, data: stats });
});

// @desc    Get class attendance history
// @route   GET /api/v1/attendance/class/:classId
// @access  Private
const getClassAttendance = asyncHandler(async (req, res) => {
  const { page, limit, skip, sortBy, sortOrder } = getPaginationOptions(req.query);
  const db = getDB();

  let sql = `
    SELECT sess.*, sub.name as subjectName
    FROM attendance_sessions sess
    LEFT JOIN subjects sub ON sess.subjectId = sub.id
    WHERE sess.classId = ? AND sess.isDeleted = 0 AND sess.isArchived = 0
  `;
  const params = [req.params.classId];

  if (req.query.date) {
    const date = new Date(req.query.date);
    date.setUTCHours(0, 0, 0, 0);
    sql += ' AND sess.date = ?';
    params.push(date.toISOString());
  }
  
  if (req.query.subjectId) {
    sql += ' AND sess.subjectId = ?';
    params.push(req.query.subjectId);
  }

  const countSql = `SELECT COUNT(*) as count FROM (${sql})`;
  const totalCount = db.prepare(countSql).get(...params).count;

  const validSortColumns = ['id', 'date', 'period', 'createdAt'];
  const orderColumn = validSortColumns.includes(sortBy) ? `sess.${sortBy}` : 'sess.createdAt';
  const dir = sortOrder === -1 ? 'DESC' : 'ASC';
  
  sql += ` ORDER BY ${orderColumn} ${dir} LIMIT ? OFFSET ?`;
  params.push(limit, skip);

  const rows = db.prepare(sql).all(...params);

  const records = rows.map(row => ({
    ...row,
    _id: row.id,
    subjectId: {
      _id: row.subjectId,
      name: row.subjectName
    }
  }));

  res.status(200).json({
    success: true,
    data: formatPaginatedResponse(records, totalCount, page, limit)
  });
});

// @desc    Soft delete attendance session
// @route   DELETE /api/v1/attendance/:id
// @access  Private (Admin/Faculty)
const deleteAttendance = asyncHandler(async (req, res) => {
  const session = await Attendance.findById(req.params.id);
  if (!session || session.isDeleted) {
    throw new ApiError(404, 'Attendance session not found');
  }

  const previousData = { ...session };
  
  await Attendance.findByIdAndUpdate(session.id, {
    isDeleted: true,
    deletedAt: new Date()
  });

  await AuditLog.create({
    userId: req.user.id || req.user._id,
    action: 'DELETE',
    resource: 'Attendance',
    resourceId: session.id,
    previousData: JSON.stringify(previousData),
    newData: JSON.stringify({ ...session, isDeleted: true, deletedAt: new Date() })
  });

  // Re-evaluate analytics for all students in session
  attendanceService.updateStudentAnalyticsCache(session.attendanceRecords.map(r => r.studentId)).catch(console.error);

  res.status(200).json({ success: true, message: 'Attendance session deleted successfully' });
});

// @desc    Restore soft deleted attendance session
// @route   PATCH /api/v1/attendance/:id/restore
// @access  Private (Admin)
const restoreAttendance = asyncHandler(async (req, res) => {
  const session = await Attendance.findById(req.params.id);
  if (!session) {
    throw new ApiError(404, 'Attendance session not found');
  }

  const previousData = { ...session };
  
  const updatedSession = await Attendance.findByIdAndUpdate(session.id, {
    isDeleted: false,
    deletedAt: null
  });

  await AuditLog.create({
    userId: req.user.id || req.user._id,
    action: 'RESTORE',
    resource: 'Attendance',
    resourceId: session.id,
    previousData: JSON.stringify(previousData),
    newData: JSON.stringify(updatedSession)
  });

  // Re-evaluate analytics
  attendanceService.updateStudentAnalyticsCache(session.attendanceRecords.map(r => r.studentId)).catch(console.error);

  res.status(200).json({ success: true, message: 'Attendance session restored successfully', data: updatedSession });
});

// @desc    Archive attendance session
// @route   PATCH /api/v1/attendance/archive
// @access  Private (Admin)
const archiveAttendance = asyncHandler(async (req, res) => {
  const { academicYear, beforeDate } = req.body;
  const db = getDB();

  let sql = 'UPDATE attendance_sessions SET isArchived = 1, archivedAt = ? WHERE isDeleted = 0 AND isArchived = 0';
  const params = [new Date().toISOString()];

  let filterDesc = {};

  if (academicYear) {
    sql += ' AND academicYear = ?';
    params.push(academicYear);
    filterDesc.academicYear = academicYear;
  }
  if (beforeDate) {
    const date = new Date(beforeDate);
    date.setUTCHours(0, 0, 0, 0);
    sql += ' AND date < ?';
    params.push(date.toISOString());
    filterDesc.beforeDate = date;
  }

  const result = db.prepare(sql).run(...params);

  await AuditLog.create({
    userId: req.user.id || req.user._id,
    action: 'ARCHIVE_BULK',
    resource: 'Attendance',
    newData: JSON.stringify({ count: result.changes, filter: filterDesc })
  });

  res.status(200).json({ success: true, message: `${result.changes} sessions archived successfully` });
});

module.exports = {
  markAttendance,
  updateAttendance,
  getAttendanceById,
  getStudentAttendance,
  getClassAttendance,
  deleteAttendance,
  restoreAttendance,
  archiveAttendance
};
