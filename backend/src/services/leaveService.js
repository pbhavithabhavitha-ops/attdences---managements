const Leave = require('../models/Leave');

const applyForLeave = async (studentId, data) => {
  const leave = await Leave.create({
    studentId,
    startDate: new Date(data.startDate),
    endDate: new Date(data.endDate),
    reason: data.reason
  });
  return leave;
};

const updateLeaveStatus = async (leaveId, status, userId, remarks = '') => {
  const leave = await Leave.findByIdAndUpdate(
    leaveId,
    { status, approvedBy: userId, remarks },
    { new: true }
  );
  return leave;
};

const getApprovedLeavesForDate = async (date) => {
  const targetDate = new Date(date);
  targetDate.setUTCHours(0, 0, 0, 0);

  const leaves = await Leave.find({
    status: 'approved',
    startDate: { $lte: targetDate },
    endDate: { $gte: targetDate }
  });

  return leaves;
};

module.exports = {
  applyForLeave,
  updateLeaveStatus,
  getApprovedLeavesForDate
};
