const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');

const Settings = {
  findOne: (query = {}) => {
    const db = getDB();
    let sql = 'SELECT * FROM settings WHERE 1=1';
    const params = [];

    if (query.institutionId === null) {
      sql += ' AND institutionId IS NULL';
    } else if (query.institutionId) {
      sql += ' AND institutionId = ?';
      params.push(query.institutionId);
    }

    const stmt = db.prepare(sql);
    const settings = stmt.get(...params);
    
    if (settings) {
      if (settings.workingDays) settings.workingDays = JSON.parse(settings.workingDays);
      if (settings.lateEntryRules) settings.lateEntryRules = JSON.parse(settings.lateEntryRules);
    }
    
    return settings;
  },

  findById: (id) => {
    const db = getDB();
    const stmt = db.prepare('SELECT * FROM settings WHERE id = ?');
    const settings = stmt.get(id);
    
    if (settings) {
      if (settings.workingDays) settings.workingDays = JSON.parse(settings.workingDays);
      if (settings.lateEntryRules) settings.lateEntryRules = JSON.parse(settings.lateEntryRules);
    }
    
    return settings;
  },

  create: (data) => {
    const db = getDB();
    const id = uuidv4();
    
    const stmt = db.prepare(`
      INSERT INTO settings (
        id, institutionId, minimumAttendancePercentage, workingDays, lateEntryRules
      ) VALUES (?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.institutionId || null,
      data.minimumAttendancePercentage || 75,
      data.workingDays ? JSON.stringify(data.workingDays) : JSON.stringify(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']),
      data.lateEntryRules ? JSON.stringify(data.lateEntryRules) : JSON.stringify({ allowLateEntry: true, lateThresholdMinutes: 15 })
    );

    return Settings.findById(id);
  },

  findByIdAndUpdate: (id, updateData) => {
    const db = getDB();
    const fields = [];
    const values = [];

    if (updateData.minimumAttendancePercentage !== undefined) {
      fields.push('minimumAttendancePercentage = ?');
      values.push(updateData.minimumAttendancePercentage);
    }
    if (updateData.workingDays !== undefined) {
      fields.push('workingDays = ?');
      values.push(JSON.stringify(updateData.workingDays));
    }
    if (updateData.lateEntryRules !== undefined) {
      fields.push('lateEntryRules = ?');
      values.push(JSON.stringify(updateData.lateEntryRules));
    }

    if (fields.length === 0) return Settings.findById(id);

    fields.push('updatedAt = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = db.prepare(`UPDATE settings SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);

    return Settings.findById(id);
  }
};

module.exports = Settings;
