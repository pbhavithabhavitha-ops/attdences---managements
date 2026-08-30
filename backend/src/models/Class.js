const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const Class = {
  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM classes WHERE 1=1';
    const params = [];

    if (query.departmentId) {
      sql += ' AND departmentId = ?';
      params.push(query.departmentId);
    }
    if (query.courseId) {
      sql += ' AND courseId = ?';
      params.push(query.courseId);
    }
    if (query.semester) {
      sql += ' AND semester = ?';
      params.push(query.semester);
    }
    if (query.academicYear) {
      sql += ' AND academicYear = ?';
      params.push(query.academicYear);
    }

    const stmt = db.prepare(sql);
    return stmt.all(...params);
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM classes WHERE id = ?');
    return stmt.get(id);
  },

  countDocuments: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT COUNT(*) as count FROM classes WHERE 1=1';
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
      INSERT INTO classes (
        id, name, departmentId, courseId, semester, section, academicYear
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.name,
      data.departmentId,
      data.courseId,
      data.semester,
      data.section,
      data.academicYear
    );

    return Class.findById(id);
  }
};

module.exports = Class;
