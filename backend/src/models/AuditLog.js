const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const AuditLog = {
  create: (data) => {
    const db = getDB();
    const id = uuidv4();
    
    const stmt = db.prepare(`
      INSERT INTO audit_logs (
        id, userId, action, resource, resourceId, previousData, newData
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.userId,
      data.action,
      data.resource || data.entity, // mapping old Mongoose fields if needed
      data.resourceId || data.entityId,
      data.previousData ? JSON.stringify(data.previousData) : null,
      data.newData ? JSON.stringify(data.newData) : (data.details ? JSON.stringify({ details: data.details }) : null)
    );

    return AuditLog.findById(id);
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM audit_logs WHERE id = ?');
    const log = stmt.get(id);
    if (log) {
      if (log.previousData) log.previousData = JSON.parse(log.previousData);
      if (log.newData) log.newData = JSON.parse(log.newData);
    }
    return log;
  },

  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM audit_logs WHERE 1=1';
    const params = [];

    if (query.userId) {
      sql += ' AND userId = ?';
      params.push(query.userId);
    }
    if (query.action) {
      sql += ' AND action = ?';
      params.push(query.action);
    }
    
    sql += ' ORDER BY createdAt DESC';

    const stmt = db.prepare(sql);
    const logs = stmt.all(...params);
    
    logs.forEach(log => {
      if (log.previousData) log.previousData = JSON.parse(log.previousData);
      if (log.newData) log.newData = JSON.parse(log.newData);
    });

    return logs;
  }
};

module.exports = AuditLog;
