const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const Attendance = {
  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM attendance_sessions WHERE 1=1';
    const params = [];

    if (query.classId) {
      sql += ' AND classId = ?';
      params.push(query.classId);
    }
    if (query.subjectId) {
      sql += ' AND subjectId = ?';
      params.push(query.subjectId);
    }
    if (query.date) {
      if (typeof query.date === 'object' && query.date.$lt) {
        sql += ' AND date < ?';
        params.push(query.date.$lt.toISOString());
      } else {
        sql += ' AND date = ?';
        params.push(query.date instanceof Date ? query.date.toISOString() : new Date(query.date).toISOString());
      }
    }
    if (query.isDeleted !== undefined) {
      sql += ' AND isDeleted = ?';
      params.push(query.isDeleted ? 1 : 0);
    }
    if (query.isArchived !== undefined) {
      sql += ' AND isArchived = ?';
      params.push(query.isArchived ? 1 : 0);
    }
    if (query.academicYear) {
      sql += ' AND academicYear = ?';
      params.push(query.academicYear);
    }

    const stmt = db.prepare(sql);
    const sessions = stmt.all(...params);

    // Fetch records for each session
    if (sessions.length > 0) {
      const getRecords = db.prepare('SELECT * FROM attendance_records WHERE sessionId = ?');
      sessions.forEach(session => {
        session.attendanceRecords = getRecords.all(session.id);
        session.isDeleted = session.isDeleted === 1;
        session.isArchived = session.isArchived === 1;
      });
    }

    return sessions;
  },

  findOne: (query) => {
    const db = getDB();
    let sql = 'SELECT * FROM attendance_sessions WHERE 1=1';
    const params = [];

    if (query.classId) {
      sql += ' AND classId = ?';
      params.push(query.classId);
    }
    if (query.subjectId) {
      sql += ' AND subjectId = ?';
      params.push(query.subjectId);
    }
    if (query.date) {
      sql += ' AND date = ?';
      params.push(query.date instanceof Date ? query.date.toISOString() : new Date(query.date).toISOString());
    }
    if (query.period !== undefined) {
      sql += ' AND period = ?';
      params.push(query.period);
    }
    if (query.isDeleted !== undefined) {
      sql += ' AND isDeleted = ?';
      params.push(query.isDeleted ? 1 : 0);
    }
    if (query.isArchived !== undefined) {
      sql += ' AND isArchived = ?';
      params.push(query.isArchived ? 1 : 0);
    }

    const stmt = db.prepare(sql);
    const session = stmt.get(...params);

    if (session) {
      const getRecords = db.prepare('SELECT * FROM attendance_records WHERE sessionId = ?');
      session.attendanceRecords = getRecords.all(session.id);
      session.isDeleted = session.isDeleted === 1;
      session.isArchived = session.isArchived === 1;
    }

    return session;
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM attendance_sessions WHERE id = ?');
    const session = stmt.get(id);

    if (session) {
      const getRecords = db.prepare('SELECT * FROM attendance_records WHERE sessionId = ?');
      session.attendanceRecords = getRecords.all(id);
      session.isDeleted = session.isDeleted === 1;
      session.isArchived = session.isArchived === 1;
    }

    return session;
  },

  countDocuments: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT COUNT(*) as count FROM attendance_sessions WHERE 1=1';
    const params = [];

    if (query.classId) {
      sql += ' AND classId = ?';
      params.push(query.classId);
    }
    if (query.isDeleted !== undefined) {
      sql += ' AND isDeleted = ?';
      params.push(query.isDeleted ? 1 : 0);
    }
    if (query.isArchived !== undefined) {
      sql += ' AND isArchived = ?';
      params.push(query.isArchived ? 1 : 0);
    }
    if (query.date) {
      if (typeof query.date === 'object' && query.date.$lt) {
        sql += ' AND date < ?';
        params.push(query.date.$lt.toISOString());
      } else {
        sql += ' AND date = ?';
        params.push(query.date instanceof Date ? query.date.toISOString() : new Date(query.date).toISOString());
      }
    }
    if (query.subjectId) {
      sql += ' AND subjectId = ?';
      params.push(query.subjectId);
    }
    if (query.academicYear) {
      sql += ' AND academicYear = ?';
      params.push(query.academicYear);
    }

    const stmt = db.prepare(sql);
    const row = stmt.get(...params);
    return row.count;
  },

  create: (data) => {
    const db = getDB();
    const id = uuidv4();
    
    db.transaction(() => {
      const stmt = db.prepare(`
        INSERT INTO attendance_sessions (
          id, classId, subjectId, facultyId, date, period, academicYear, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      stmt.run(
        id,
        data.classId,
        data.subjectId,
        data.facultyId,
        data.date instanceof Date ? data.date.toISOString() : new Date(data.date).toISOString(),
        data.period,
        data.academicYear,
        data.status || 'SUBMITTED'
      );

      if (data.attendanceRecords && data.attendanceRecords.length > 0) {
        const insertRecord = db.prepare(`
          INSERT INTO attendance_records (id, sessionId, studentId, status, remarks)
          VALUES (?, ?, ?, ?, ?)
        `);
        data.attendanceRecords.forEach(record => {
          insertRecord.run(
            uuidv4(),
            id,
            record.studentId,
            record.status,
            record.remarks || null
          );
        });
      }
    })();

    return Attendance.findById(id);
  },

  updateMany: (query, updateData) => {
    const db = getDB();
    let sql = 'UPDATE attendance_sessions SET ';
    const params = [];
    const setFields = [];

    if (updateData.$set) {
      if (updateData.$set.isArchived !== undefined) {
        setFields.push('isArchived = ?');
        params.push(updateData.$set.isArchived ? 1 : 0);
      }
      if (updateData.$set.archivedAt !== undefined) {
        setFields.push('archivedAt = ?');
        params.push(updateData.$set.archivedAt instanceof Date ? updateData.$set.archivedAt.toISOString() : new Date(updateData.$set.archivedAt).toISOString());
      }
    }

    if (setFields.length === 0) return { modifiedCount: 0 };
    sql += setFields.join(', ') + ' WHERE 1=1';

    if (query.academicYear) {
      sql += ' AND academicYear = ?';
      params.push(query.academicYear);
    }
    if (query.date && query.date.$lt) {
      sql += ' AND date < ?';
      params.push(query.date.$lt.toISOString());
    }
    if (query.isDeleted !== undefined) {
      sql += ' AND isDeleted = ?';
      params.push(query.isDeleted ? 1 : 0);
    }
    if (query.isArchived !== undefined) {
      sql += ' AND isArchived = ?';
      params.push(query.isArchived ? 1 : 0);
    }

    const stmt = db.prepare(sql);
    const result = stmt.run(...params);
    return { modifiedCount: result.changes };
  }
};

module.exports = Attendance;
