const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const AttendanceCorrection = {
  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM attendance_corrections WHERE 1=1';
    const params = [];

    if (query.status) {
      sql += ' AND status = ?';
      params.push(query.status);
    }
    if (query.studentId) {
      sql += ' AND studentId = ?';
      params.push(query.studentId);
    }

    // Default sort by createdAt DESC since it's common for these
    sql += ' ORDER BY createdAt DESC';

    const stmt = db.prepare(sql);
    return stmt.all(...params);
  },

  findOne: (query) => {
    const db = getDB();
    let sql = 'SELECT * FROM attendance_corrections WHERE 1=1';
    const params = [];

    if (query.studentId) {
      sql += ' AND studentId = ?';
      params.push(query.studentId);
    }
    if (query.attendanceSessionId) {
      sql += ' AND attendanceSessionId = ?';
      params.push(query.attendanceSessionId);
    }
    if (query.status) {
      sql += ' AND status = ?';
      params.push(query.status);
    }

    const stmt = db.prepare(sql);
    return stmt.get(...params);
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM attendance_corrections WHERE id = ?');
    return stmt.get(id);
  },

  create: (data) => {
    const db = getDB();
    const id = uuidv4();
    
    const stmt = db.prepare(`
      INSERT INTO attendance_corrections (
        id, studentId, attendanceSessionId, date, subjectId, reason, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.studentId,
      data.attendanceSessionId,
      data.date instanceof Date ? data.date.toISOString() : new Date(data.date).toISOString(),
      data.subjectId,
      data.reason,
      data.status || 'PENDING'
    );

    return AttendanceCorrection.findById(id);
  },

  findByIdAndUpdate: (id, updateData) => {
    const db = getDB();
    const fields = [];
    const values = [];

    const allowedFields = ['status', 'reviewedBy', 'reviewNotes'];

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        fields.push(`${field} = ?`);
        values.push(updateData[field]);
      }
    });

    if (fields.length === 0) return AttendanceCorrection.findById(id);

    fields.push('updatedAt = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = db.prepare(`UPDATE attendance_corrections SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);

    return AttendanceCorrection.findById(id);
  }
};

module.exports = AttendanceCorrection;
