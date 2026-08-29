const asyncHandler = require('../utils/asyncHandler');
const attendanceService = require('../services/attendanceService');
const Attendance = require('../models/Attendance');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const { getPaginationOptions, formatPaginatedResponse } = require('../utils/pagination');

// @desc    Mark attendance
// @route   POST /api/v1/attendance
// @access  Private (Admin/Faculty)
const markAttendance = asyncHandler(async (req, res) => {
  const result = await attendanceService.markAttendance(req.user._id, req.body);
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

  const previousData = session.toObject();
  session.attendanceRecords = req.body.attendanceRecords;
  await session.save();

  await AuditLog.create({
    userId: req.user._id,
    action: 'UPDATE',
    resource: 'Attendance',
    resourceId: session._id,
    previousData,
    newData: session.toObject()
  });

  // Re-evaluate analytics
  attendanceService.updateStudentAnalyticsCache(req.body.attendanceRecords.map(r => r.studentId)).catch(console.error);

  res.status(200).json({ success: true, data: session });
});

// @desc    Get attendance session by ID
// @route   GET /api/v1/attendance/:id
// @access  Private
const getAttendanceById = asyncHandler(async (req, res) => {
  const session = await Attendance.findOne({ _id: req.params.id, isDeleted: false })
    .populate('classId', 'name')
    .populate('subjectId', 'name')
    .populate('facultyId', 'designation')
    .populate('attendanceRecords.studentId', 'studentId rollNumber');

  if (!session) throw new ApiError(404, 'Attendance session not found');

  res.status(200).json({ success: true, data: session });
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
  const filter = { classId: req.params.classId, isDeleted: false, isArchived: false };

  if (req.query.date) {
    const date = new Date(req.query.date);
    date.setUTCHours(0, 0, 0, 0);
    filter.date = date;
  }
  
  if (req.query.subjectId) filter.subjectId = req.query.subjectId;

  const totalCount = await Attendance.countDocuments(filter);
  const records = await Attendance.find(filter)
    .populate('subjectId', 'name')
    .populate('facultyId')
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit);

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

  const previousData = session.toObject();
  session.isDeleted = true;
  session.deletedAt = new Date();
  await session.save();

  await AuditLog.create({
    userId: req.user._id,
    action: 'DELETE',
    resource: 'Attendance',
    resourceId: session._id,
    previousData,
    newData: session.toObject()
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

  const previousData = session.toObject();
  session.isDeleted = false;
  session.deletedAt = undefined;
  await session.save();

  await AuditLog.create({
    userId: req.user._id,
    action: 'RESTORE',
    resource: 'Attendance',
    resourceId: session._id,
    previousData,
    newData: session.toObject()
  });

  // Re-evaluate analytics
  attendanceService.updateStudentAnalyticsCache(session.attendanceRecords.map(r => r.studentId)).catch(console.error);

  res.status(200).json({ success: true, message: 'Attendance session restored successfully', data: session });
});

// @desc    Archive attendance session
// @route   PATCH /api/v1/attendance/archive
// @access  Private (Admin)
const archiveAttendance = asyncHandler(async (req, res) => {
  const { academicYear, beforeDate } = req.body;
  const filter = { isDeleted: false, isArchived: false };

  if (academicYear) filter.academicYear = academicYear;
  if (beforeDate) {
    const date = new Date(beforeDate);
    date.setUTCHours(0, 0, 0, 0);
    filter.date = { $lt: date };
  }

  const result = await Attendance.updateMany(filter, {
    $set: { isArchived: true, archivedAt: new Date() }
  });

  await AuditLog.create({
    userId: req.user._id,
    action: 'ARCHIVE_BULK',
    resource: 'Attendance',
    newData: { count: result.modifiedCount, filter }
  });

  res.status(200).json({ success: true, message: `${result.modifiedCount} sessions archived successfully` });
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
