const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const Course = {
  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM courses WHERE 1=1';
    const params = [];

    if (query.departmentId) {
      sql += ' AND departmentId = ?';
      params.push(query.departmentId);
    }

    const stmt = db.prepare(sql);
    return stmt.all(...params);
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM courses WHERE id = ?');
    return stmt.get(id);
  },

  countDocuments: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT COUNT(*) as count FROM courses WHERE 1=1';
    const params = [];

    if (query.departmentId) {
      sql += ' AND departmentId = ?';
      params.push(query.departmentId);
    }

    const stmt = db.prepare(sql);
    const row = stmt.get(...params);
    return row.count;
  },

  create: (data) => {
    const db = getDB();
    const id = uuidv4();
    
    const stmt = db.prepare(`
      INSERT INTO courses (
        id, name, courseCode, departmentId, duration, description
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.name,
      data.courseCode,
      data.departmentId,
      data.duration,
      data.description || null
    );

    return Course.findById(id);
  }
};

module.exports = Course;
