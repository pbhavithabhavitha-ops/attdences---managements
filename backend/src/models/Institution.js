const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const Institution = {
  find: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM institutions WHERE 1=1';
    const params = [];

    if (query.status) {
      sql += ' AND status = ?';
      params.push(query.status);
    }

    const stmt = db.prepare(sql);
    return stmt.all(...params);
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM institutions WHERE id = ?');
    return stmt.get(id);
  },

  create: (data) => {
    const db = getDB();
    const id = uuidv4();
    
    const stmt = db.prepare(`
      INSERT INTO institutions (
        id, name, code, address, status
      ) VALUES (?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.name,
      data.code,
      data.address || null,
      data.status || 'ACTIVE'
    );

    return Institution.findById(id);
  }
};

module.exports = Institution;
