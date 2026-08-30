const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const Subject = {
  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM subjects WHERE 1=1';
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
    const stmt = db.prepare('SELECT * FROM subjects WHERE id = ?');
    return stmt.get(id);
  },

  countDocuments: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT COUNT(*) as count FROM subjects WHERE 1=1';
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
      INSERT INTO subjects (
        id, name, subjectCode, departmentId, courseId, semester, credits, academicYear
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.name,
      data.subjectCode,
      data.departmentId,
      data.courseId,
      data.semester,
      data.credits,
      data.academicYear
    );

    return Subject.findById(id);
  }
};

module.exports = Subject;
