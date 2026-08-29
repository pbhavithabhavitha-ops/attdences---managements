const AttendanceCorrection = require('../models/AttendanceCorrection');
const Attendance = require('../models/Attendance');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');

const submitCorrection = async (studentId, data) => {
  const existing = await AttendanceCorrection.findOne({
    studentId,
    attendanceSessionId: data.attendanceSessionId,
    status: 'PENDING'
  });

  if (existing) {
    throw new ApiError(409, 'A pending correction request already exists for this session.');
  }

  return AttendanceCorrection.create({
    studentId,
    attendanceSessionId: data.attendanceSessionId,
    date: data.date,
    subjectId: data.subjectId,
    reason: data.reason,
    status: 'PENDING'
  });
};

const reviewCorrection = async (correctionId, reviewerId, action, reviewNotes) => {
  const correction = await AttendanceCorrection.findById(correctionId);
  if (!correction) throw new ApiError(404, 'Correction request not found');
  if (correction.status !== 'PENDING') throw new ApiError(400, 'Request is already processed');

  correction.status = action === 'approve' ? 'APPROVED' : 'REJECTED';
  correction.reviewedBy = reviewerId;
  correction.reviewNotes = reviewNotes;

  await correction.save();

  if (action === 'approve') {
    // Audit log + Update Original Attendance
    const attendanceSession = await Attendance.findById(correction.attendanceSessionId);
    if (attendanceSession) {
      const record = attendanceSession.attendanceRecords.find(r => r.studentId.toString() === correction.studentId.toString());
      if (record) {
        const oldStatus = record.status;
        record.status = 'present'; // typically approved to present, but can be parameterized in a real app
        record.remarks = `Correction Approved: ${correction.reason}`;
        await attendanceSession.save();

        await AuditLog.create({
          action: 'UPDATE',
          entity: 'Attendance',
          entityId: attendanceSession._id,
          performedBy: reviewerId,
          details: `Student ${correction.studentId} status changed from ${oldStatus} to present. Reason: ${correction.reason}`
        });

        // Trigger cache update
        const { updateStudentAnalyticsCache } = require('./attendanceService');
        await updateStudentAnalyticsCache([correction.studentId]).catch(console.error);
      }
    }
  }

  return correction;
};

const getCorrections = async (filters) => {
  return AttendanceCorrection.find(filters)
    .populate('studentId', 'rollNumber')
    .populate('subjectId', 'name code')
    .sort({ createdAt: -1 });
};

module.exports = {
  submitCorrection,
  reviewCorrection,
  getCorrections
};
