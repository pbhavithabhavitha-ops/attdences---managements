const asyncHandler = require('../utils/asyncHandler');
const dashboardService = require('../services/dashboardService');
const ApiError = require('../utils/ApiError');

// @desc    Get admin dashboard metrics
// @route   GET /api/v1/dashboard/admin
// @access  Private (Admin)
const getAdminDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getAdminDashboard();
  res.status(200).json({ success: true, data });
});

// @desc    Get faculty dashboard metrics
// @route   GET /api/v1/dashboard/faculty
// @access  Private (Faculty)
const getFacultyDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getFacultyDashboard(req.user._id);
  res.status(200).json({ success: true, data });
});

// @desc    Get student dashboard metrics
// @route   GET /api/v1/dashboard/student
// @access  Private (Student)
const getStudentDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getStudentDashboard(req.user._id);
  res.status(200).json({ success: true, data });
});

module.exports = {
  getAdminDashboard,
  getFacultyDashboard,
  getStudentDashboard
};
