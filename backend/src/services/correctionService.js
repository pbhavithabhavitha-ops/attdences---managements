const AttendanceCorrection = require('../models/AttendanceCorrection');
const Attendance = require('../models/Attendance');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const { getDB } = require('../config/db');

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

  const newStatus = action === 'approve' ? 'APPROVED' : 'REJECTED';

  const updatedCorrection = await AttendanceCorrection.findByIdAndUpdate(correctionId, {
    status: newStatus,
    reviewedBy: reviewerId,
    reviewNotes: reviewNotes
  });

  if (action === 'approve') {
    // Audit log + Update Original Attendance
    const attendanceSession = await Attendance.findById(correction.attendanceSessionId);
    if (attendanceSession) {
      const record = attendanceSession.attendanceRecords.find(r => r.studentId === correction.studentId);
      if (record) {
        const oldStatus = record.status;
        
        const db = getDB();
        const updateStmt = db.prepare('UPDATE attendance_records SET status = ?, remarks = ? WHERE sessionId = ? AND studentId = ?');
        updateStmt.run('present', `Correction Approved: ${correction.reason}`, attendanceSession.id, correction.studentId);

        await AuditLog.create({
          userId: reviewerId,
          action: 'UPDATE',
          entity: 'Attendance',
          entityId: attendanceSession.id,
          details: `Student ${correction.studentId} status changed from ${oldStatus} to present. Reason: ${correction.reason}`
        });

        // Trigger cache update
        const { updateStudentAnalyticsCache } = require('./attendanceService');
        await updateStudentAnalyticsCache([correction.studentId]).catch(console.error);
      }
    }
  }

  return updatedCorrection;
};

const getCorrections = async (filters) => {
  const db = getDB();
  let sql = `
    SELECT 
      c.*,
      s.rollNumber as studentRollNumber,
      sub.name as subjectName,
      sub.subjectCode as subjectCode
    FROM attendance_corrections c
    LEFT JOIN students s ON c.studentId = s.id
    LEFT JOIN subjects sub ON c.subjectId = sub.id
    WHERE 1=1
  `;
  const params = [];

  if (filters.studentId) {
    sql += ' AND c.studentId = ?';
    params.push(filters.studentId);
  }
  if (filters.status) {
    sql += ' AND c.status = ?';
    params.push(filters.status);
  }

  sql += ' ORDER BY c.createdAt DESC';

  const stmt = db.prepare(sql);
  const rows = stmt.all(...params);

  // Format the output to match what frontend expects from populate
  return rows.map(row => ({
    ...row,
    studentId: {
      _id: row.studentId,
      rollNumber: row.studentRollNumber
    },
    subjectId: {
      _id: row.subjectId,
      name: row.subjectName,
      code: row.subjectCode
    }
  }));
};

module.exports = {
  submitCorrection,
  reviewCorrection,
  getCorrections
};
