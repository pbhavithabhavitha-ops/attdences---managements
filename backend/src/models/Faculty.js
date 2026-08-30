const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const Faculty = {
  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM faculty WHERE 1=1';
    const params = [];

    if (query.departmentId) {
      sql += ' AND departmentId = ?';
      params.push(query.departmentId);
    }

    const stmt = db.prepare(sql);
    return stmt.all(...params);
  },

  findOne: (query) => {
    const db = getDB();
    if (query.userId) {
      const stmt = db.prepare('SELECT * FROM faculty WHERE userId = ?');
      return stmt.get(query.userId);
    }
    return null;
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM faculty WHERE id = ?');
    return stmt.get(id);
  },

  countDocuments: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT COUNT(*) as count FROM faculty WHERE 1=1';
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
    
    db.transaction(() => {
      const stmt = db.prepare(`
        INSERT INTO faculty (id, userId, facultyId, employeeId, departmentId, designation)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      stmt.run(
        id,
        data.userId,
        data.facultyId,
        data.employeeId,
        data.departmentId,
        data.designation
      );

      // Insert assigned subjects
      if (data.assignedSubjects && data.assignedSubjects.length > 0) {
        const insertSubject = db.prepare('INSERT INTO subject_faculty (facultyId, subjectId) VALUES (?, ?)');
        data.assignedSubjects.forEach(subjectId => {
          insertSubject.run(id, subjectId);
        });
      }

      // Insert assigned classes
      if (data.assignedClasses && data.assignedClasses.length > 0) {
        const insertClass = db.prepare('INSERT INTO faculty_classes (facultyId, classId) VALUES (?, ?)');
        data.assignedClasses.forEach(classId => {
          insertClass.run(id, classId);
        });
      }
    })();

    return Faculty.findById(id);
  },

  findByIdAndUpdate: (id, updateData) => {
    const db = getDB();
    const fields = [];
    const values = [];

    const allowedFields = ['facultyId', 'employeeId', 'departmentId', 'designation'];

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        fields.push(`${field} = ?`);
        values.push(updateData[field]);
      }
    });

    db.transaction(() => {
      if (fields.length > 0) {
        fields.push('updatedAt = CURRENT_TIMESTAMP');
        values.push(id);
        const stmt = db.prepare(`UPDATE faculty SET ${fields.join(', ')} WHERE id = ?`);
        stmt.run(...values);
      }

      // Update assigned subjects
      if (updateData.assignedSubjects !== undefined) {
        db.prepare('DELETE FROM subject_faculty WHERE facultyId = ?').run(id);
        if (updateData.assignedSubjects.length > 0) {
          const insertSubject = db.prepare('INSERT INTO subject_faculty (facultyId, subjectId) VALUES (?, ?)');
          updateData.assignedSubjects.forEach(subjectId => {
            insertSubject.run(id, subjectId);
          });
        }
      }

      // Update assigned classes
      if (updateData.assignedClasses !== undefined) {
        db.prepare('DELETE FROM faculty_classes WHERE facultyId = ?').run(id);
        if (updateData.assignedClasses.length > 0) {
          const insertClass = db.prepare('INSERT INTO faculty_classes (facultyId, classId) VALUES (?, ?)');
          updateData.assignedClasses.forEach(classId => {
            insertClass.run(id, classId);
          });
        }
      }
    })();

    return Faculty.findById(id);
  },

  findByIdAndDelete: (id) => {
    const db = getDB();
    const stmt = db.prepare('DELETE FROM faculty WHERE id = ?');
    stmt.run(id);
    return true;
  }
};

module.exports = Faculty;
