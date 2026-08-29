const asyncHandler = require('../utils/asyncHandler');
const correctionService = require('../services/correctionService');
const ApiError = require('../utils/ApiError');
const Student = require('../models/Student');

const submitCorrection = asyncHandler(async (req, res) => {
  // Assuming student submits it. We need their studentId.
  const student = await Student.findOne({ userId: req.user.id });
  if (!student) throw new ApiError(403, 'Only students can submit correction requests');

  const correction = await correctionService.submitCorrection(student._id, req.body);
  
  res.status(201).json({
    success: true,
    data: correction
  });
});

const getPendingCorrections = asyncHandler(async (req, res) => {
  const corrections = await correctionService.getCorrections({ status: 'PENDING' });
  res.status(200).json({
    success: true,
    data: corrections
  });
});

const reviewCorrection = asyncHandler(async (req, res) => {
  const { action, reviewNotes } = req.body;
  if (!['approve', 'reject'].includes(action)) {
    throw new ApiError(400, 'Action must be either "approve" or "reject"');
  }

  const correction = await correctionService.reviewCorrection(req.params.id, req.user.id, action, reviewNotes);
  
  res.status(200).json({
    success: true,
    data: correction
  });
});

module.exports = {
  submitCorrection,
  getPendingCorrections,
  reviewCorrection
};
