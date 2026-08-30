const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const Leave = {
  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM leaves WHERE 1=1';
    const params = [];

    if (query.status) {
      sql += ' AND status = ?';
      params.push(query.status);
    }
    if (query.studentId) {
      sql += ' AND studentId = ?';
      params.push(query.studentId);
    }
    if (query.startDate) {
      if (typeof query.startDate === 'object' && query.startDate.$lte) {
        sql += ' AND startDate <= ?';
        params.push(query.startDate.$lte.toISOString());
      }
    }
    if (query.endDate) {
      if (typeof query.endDate === 'object' && query.endDate.$gte) {
        sql += ' AND endDate >= ?';
        params.push(query.endDate.$gte.toISOString());
      }
    }

    const stmt = db.prepare(sql);
    return stmt.all(...params);
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM leaves WHERE id = ?');
    return stmt.get(id);
  },

  countDocuments: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT COUNT(*) as count FROM leaves WHERE 1=1';
    const params = [];

    if (query.status) {
      sql += ' AND status = ?';
      params.push(query.status);
    }
    
    const stmt = db.prepare(sql);
    const row = stmt.get(...params);
    return row.count;
  },

  create: (data) => {
    const db = getDB();
    const id = uuidv4();
    
    const stmt = db.prepare(`
      INSERT INTO leaves (
        id, studentId, startDate, endDate, reason, status
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.studentId,
      data.startDate instanceof Date ? data.startDate.toISOString() : new Date(data.startDate).toISOString(),
      data.endDate instanceof Date ? data.endDate.toISOString() : new Date(data.endDate).toISOString(),
      data.reason,
      data.status || 'pending'
    );

    return Leave.findById(id);
  },

  findByIdAndUpdate: (id, updateData) => {
    const db = getDB();
    const fields = [];
    const values = [];

    const allowedFields = ['status', 'approvedBy', 'remarks'];

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        fields.push(`${field} = ?`);
        values.push(updateData[field]);
      }
    });

    if (fields.length === 0) return Leave.findById(id);

    fields.push('updatedAt = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = db.prepare(`UPDATE leaves SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);

    return Leave.findById(id);
  }
};

module.exports = Leave;
