const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const Department = {
  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM departments WHERE 1=1';
    const params = [];

    if (query.isActive !== undefined) {
      sql += ' AND isActive = ?';
      params.push(query.isActive ? 1 : 0);
    }

    const stmt = db.prepare(sql);
    const deps = stmt.all(...params);
    deps.forEach(d => { d.isActive = d.isActive === 1; });
    return deps;
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM departments WHERE id = ?');
    const dep = stmt.get(id);
    if (dep) dep.isActive = dep.isActive === 1;
    return dep;
  },

  countDocuments: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT COUNT(*) as count FROM departments WHERE 1=1';
    const params = [];

    if (query.isActive !== undefined) {
      sql += ' AND isActive = ?';
      params.push(query.isActive ? 1 : 0);
    }

    const stmt = db.prepare(sql);
    const row = stmt.get(...params);
    return row.count;
  },

  create: (data) => {
    const db = getDB();
    const id = uuidv4();
    
    const stmt = db.prepare(`
      INSERT INTO departments (
        id, name, departmentCode, description, isActive
      ) VALUES (?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.name,
      data.departmentCode,
      data.description || null,
      data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
    );

    return Department.findById(id);
  }
};

module.exports = Department;
