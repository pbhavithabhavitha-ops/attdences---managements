const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const Notification = {
  create: (data) => {
    const db = getDB();
    const id = uuidv4();
    
    const stmt = db.prepare(`
      INSERT INTO notifications (
        id, userId, title, message, type
      ) VALUES (?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.userId,
      data.title,
      data.message,
      data.type || 'INFO'
    );

    return Notification.findById(id);
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM notifications WHERE id = ?');
    return stmt.get(id);
  },

  findOne: (query) => {
    const db = getDB();
    let sql = 'SELECT * FROM notifications WHERE 1=1';
    const params = [];

    if (query.userId) {
      sql += ' AND userId = ?';
      params.push(query.userId);
    }
    if (query.type) {
      sql += ' AND type = ?';
      params.push(query.type);
    }
    if (query.isRead !== undefined) {
      sql += ' AND isRead = ?';
      params.push(query.isRead ? 1 : 0);
    }

    const stmt = db.prepare(sql);
    return stmt.get(...params);
  },

  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM notifications WHERE 1=1';
    const params = [];

    if (query.userId) {
      sql += ' AND userId = ?';
      params.push(query.userId);
    }
    if (query.isRead !== undefined) {
      sql += ' AND isRead = ?';
      params.push(query.isRead ? 1 : 0);
    }

    sql += ' ORDER BY createdAt DESC';

    const stmt = db.prepare(sql);
    return stmt.all(...params);
  }
};

module.exports = Notification;
