const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const Student = {
  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM students WHERE 1=1';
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
    if (query.section) {
      sql += ' AND section = ?';
      params.push(query.section);
    }
    if (query.$or) {
      // Basic support for the search regex in controller
      const searchTerms = [];
      query.$or.forEach(condition => {
        if (condition.studentId) {
          searchTerms.push(`studentId LIKE ?`);
          params.push(`%${condition.studentId.source || condition.studentId}%`);
        }
        if (condition.rollNumber) {
          searchTerms.push(`rollNumber LIKE ?`);
          params.push(`%${condition.rollNumber.source || condition.rollNumber}%`);
        }
      });
      if (searchTerms.length > 0) {
        sql += ` AND (${searchTerms.join(' OR ')})`;
      }
    }

    const stmt = db.prepare(sql);
    return stmt.all(...params);
  },

  findOne: (query) => {
    const db = getDB();
    if (query.userId) {
      const stmt = db.prepare('SELECT * FROM students WHERE userId = ?');
      return stmt.get(query.userId);
    }
    return null;
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM students WHERE id = ?');
    return stmt.get(id);
  },

  countDocuments: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT COUNT(*) as count FROM students WHERE 1=1';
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
    if (query.section) {
      sql += ' AND section = ?';
      params.push(query.section);
    }

    const stmt = db.prepare(sql);
    const row = stmt.get(...params);
    return row.count;
  },

  create: (data) => {
    const db = getDB();
    const id = uuidv4();
    const stmt = db.prepare(`
      INSERT INTO students (
        id, userId, studentId, rollNumber, departmentId, courseId, 
        classId, section, semester, academicYear, institutionId
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.userId,
      data.studentId,
      data.rollNumber,
      data.departmentId,
      data.courseId,
      data.classId,
      data.section,
      data.semester,
      data.academicYear,
      data.institutionId || null
    );

    return Student.findById(id);
  },

  findByIdAndUpdate: (id, updateData) => {
    const db = getDB();
    const fields = [];
    const values = [];

    const allowedFields = [
      'overallAttendancePercentage', 'currentStreak', 'longestStreak',
      'studentId', 'rollNumber', 'departmentId', 'courseId', 'classId',
      'section', 'semester', 'academicYear', 'institutionId'
    ];

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        fields.push(`${field} = ?`);
        values.push(updateData[field]);
      }
    });

    if (fields.length === 0) return Student.findById(id);

    fields.push('updatedAt = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = db.prepare(`UPDATE students SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);

    return Student.findById(id);
  },

  findByIdAndDelete: (id) => {
    const db = getDB();
    const stmt = db.prepare('DELETE FROM students WHERE id = ?');
    stmt.run(id);
    return true;
  }
};

module.exports = Student;
