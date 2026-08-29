const Notification = require('../models/Notification');

const createNotification = async (userId, title, message, type = 'SYSTEM') => {
  return Notification.create({
    userId,
    title,
    message,
    type
  });
};

const triggerLowAttendanceAlert = async (studentUserId, percentage) => {
  return createNotification(
    studentUserId,
    'Low Attendance Alert',
    `Your overall attendance has dropped to ${percentage}%. Please ensure you meet the minimum requirements.`,
    'ALERT'
  );
};

const notifyCorrectionStatus = async (studentUserId, status, reason) => {
  return createNotification(
    studentUserId,
    `Attendance Correction ${status}`,
    `Your request regarding "${reason}" was ${status.toLowerCase()}.`,
    'ATTENDANCE'
  );
};

module.exports = {
  createNotification,
  triggerLowAttendanceAlert,
  notifyCorrectionStatus
};
