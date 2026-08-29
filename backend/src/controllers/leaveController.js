const asyncHandler = require('../utils/asyncHandler');
const leaveService = require('../services/leaveService');
const Leave = require('../models/Leave');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const { getPaginationOptions, formatPaginatedResponse } = require('../utils/pagination');

// @desc    Apply for leave
// @route   POST /api/v1/leaves
// @access  Private (Student)
const applyForLeave = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  if (!student) {
    throw new ApiError(403, 'User is not a student');
  }
  const leave = await leaveService.applyForLeave(student._id, req.body);
  res.status(201).json({ success: true, data: leave });
});

// @desc    Update leave status
// @route   PATCH /api/v1/leaves/:id/status
// @access  Private (Admin/Faculty)
const updateLeaveStatus = asyncHandler(async (req, res) => {
  const { status, remarks } = req.body;
  const leave = await leaveService.updateLeaveStatus(req.params.id, status, req.user._id, remarks);
  if (!leave) {
    throw new ApiError(404, 'Leave request not found');
  }
  res.status(200).json({ success: true, data: leave });
});

// @desc    Get all leaves (with filtering)
// @route   GET /api/v1/leaves
// @access  Private (Admin/Faculty)
const getAllLeaves = asyncHandler(async (req, res) => {
  const { page, limit, skip, sortBy, sortOrder } = getPaginationOptions(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const totalCount = await Leave.countDocuments(filter);
  const leaves = await Leave.find(filter)
    .populate('studentId', 'rollNumber')
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    data: formatPaginatedResponse(leaves, totalCount, page, limit)
  });
});

module.exports = {
  applyForLeave,
  updateLeaveStatus,
  getAllLeaves
};
