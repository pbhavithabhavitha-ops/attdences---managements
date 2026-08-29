const asyncHandler = require('../utils/asyncHandler');
const settingsService = require('../services/settingsService');

// @desc    Get system settings
// @route   GET /api/v1/settings
// @access  Private
const getSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.getSettings();
  res.status(200).json({ success: true, data: settings });
});

// @desc    Update system settings
// @route   PUT /api/v1/settings
// @access  Private (Admin)
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateSettings(req.body);
  res.status(200).json({ success: true, data: settings });
});

module.exports = {
  getSettings,
  updateSettings
};
