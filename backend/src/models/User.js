const { v4: uuidv4 } = require('uuid');
const { getDB } = require('../config/db');
const bcrypt = require('bcrypt');

const User = {
  findOne: (query) => {
    const db = getDB();
    if (query.email) {
      const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
      return stmt.get(query.email);
    }
    if (query._id || query.id) {
      const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
      return stmt.get(query._id || query.id);
    }
    return null;
  },

  findById: (id) => {
    return User.findOne({ id });
  },

  create: async (data) => {
    const db = getDB();
    const id = uuidv4();
    
    // Hash password if present
    let password = data.password;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      password = await bcrypt.hash(password, salt);
    }

    const stmt = db.prepare(`
      INSERT INTO users (id, name, email, phone, password, role, profileImage, isActive)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      data.name,
      data.email,
      data.phone || null,
      password,
      data.role || 'student',
      data.profileImage || 'default-profile.png',
      data.isActive !== undefined ? (data.isActive ? 1 : 0) : 1
    );

    return User.findById(id);
  },

  findByIdAndUpdate: (id, updateData) => {
    const db = getDB();
    const fields = [];
    const values = [];

    // Map common update fields
    if (updateData.lastLogin !== undefined) {
      fields.push('lastLogin = ?');
      values.push(updateData.lastLogin ? updateData.lastLogin.toISOString() : null);
    }
    if (updateData.isActive !== undefined) {
      fields.push('isActive = ?');
      values.push(updateData.isActive ? 1 : 0);
    }

    if (fields.length === 0) return User.findById(id);

    fields.push('updatedAt = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);

    return User.findById(id);
  },

  matchPassword: async (enteredPassword, storedPassword) => {
    return await bcrypt.compare(enteredPassword, storedPassword);
  },

  addRefreshToken: (userId, token) => {
    const db = getDB();
    const id = uuidv4();
    const stmt = db.prepare('INSERT INTO user_refresh_tokens (id, userId, token) VALUES (?, ?, ?)');
    stmt.run(id, userId, token);
  },

  removeRefreshToken: (userId, token) => {
    const db = getDB();
    const stmt = db.prepare('DELETE FROM user_refresh_tokens WHERE userId = ? AND token = ?');
    stmt.run(userId, token);
  }
};

module.exports = User;
