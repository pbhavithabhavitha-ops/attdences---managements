const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

let db;

const initDB = () => {
  if (db) return db;

  const dbDir = path.join(__dirname, '../../data');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const dbPath = process.env.SQLITE_DB_PATH || path.join(dbDir, 'attendease.db');
  
  db = new Database(dbPath);
  
  // Enable WAL mode for better concurrency and performance
  db.pragma('journal_mode = WAL');

  // Create tables if they don't exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'student',
      profileImage TEXT DEFAULT 'default-profile.png',
      isActive INTEGER DEFAULT 1,
      lastLogin DATETIME,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS user_refresh_tokens (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      token TEXT NOT NULL,
      FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS institutions (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      code TEXT UNIQUE NOT NULL,
      address TEXT,
      status TEXT DEFAULT 'ACTIVE',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS departments (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      departmentCode TEXT UNIQUE NOT NULL,
      description TEXT,
      isActive INTEGER DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      courseCode TEXT UNIQUE NOT NULL,
      departmentId TEXT NOT NULL,
      duration INTEGER NOT NULL,
      description TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(departmentId) REFERENCES departments(id)
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      subjectCode TEXT UNIQUE NOT NULL,
      departmentId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      semester INTEGER NOT NULL,
      credits INTEGER NOT NULL,
      academicYear TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(departmentId) REFERENCES departments(id),
      FOREIGN KEY(courseId) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS subject_faculty (
      subjectId TEXT NOT NULL,
      facultyId TEXT NOT NULL,
      PRIMARY KEY (subjectId, facultyId),
      FOREIGN KEY(subjectId) REFERENCES subjects(id) ON DELETE CASCADE,
      FOREIGN KEY(facultyId) REFERENCES faculty(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      departmentId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      semester INTEGER NOT NULL,
      section TEXT NOT NULL,
      academicYear TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(departmentId) REFERENCES departments(id),
      FOREIGN KEY(courseId) REFERENCES courses(id)
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_class_unique ON classes (courseId, semester, section, academicYear);

    CREATE TABLE IF NOT EXISTS class_students (
      classId TEXT NOT NULL,
      studentId TEXT NOT NULL,
      PRIMARY KEY (classId, studentId),
      FOREIGN KEY(classId) REFERENCES classes(id) ON DELETE CASCADE,
      FOREIGN KEY(studentId) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS class_subjects (
      classId TEXT NOT NULL,
      subjectId TEXT NOT NULL,
      PRIMARY KEY (classId, subjectId),
      FOREIGN KEY(classId) REFERENCES classes(id) ON DELETE CASCADE,
      FOREIGN KEY(subjectId) REFERENCES subjects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS faculty (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      facultyId TEXT UNIQUE NOT NULL,
      employeeId TEXT UNIQUE NOT NULL,
      departmentId TEXT NOT NULL,
      designation TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id),
      FOREIGN KEY(departmentId) REFERENCES departments(id)
    );

    CREATE TABLE IF NOT EXISTS faculty_classes (
      facultyId TEXT NOT NULL,
      classId TEXT NOT NULL,
      PRIMARY KEY (facultyId, classId),
      FOREIGN KEY(facultyId) REFERENCES faculty(id) ON DELETE CASCADE,
      FOREIGN KEY(classId) REFERENCES classes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      studentId TEXT UNIQUE NOT NULL,
      rollNumber TEXT UNIQUE NOT NULL,
      departmentId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      classId TEXT NOT NULL,
      section TEXT NOT NULL,
      semester INTEGER NOT NULL,
      academicYear TEXT NOT NULL,
      institutionId TEXT,
      overallAttendancePercentage REAL DEFAULT 0,
      currentStreak INTEGER DEFAULT 0,
      longestStreak INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id),
      FOREIGN KEY(departmentId) REFERENCES departments(id),
      FOREIGN KEY(courseId) REFERENCES courses(id),
      FOREIGN KEY(classId) REFERENCES classes(id),
      FOREIGN KEY(institutionId) REFERENCES institutions(id)
    );

    CREATE TABLE IF NOT EXISTS attendance_sessions (
      id TEXT PRIMARY KEY,
      classId TEXT NOT NULL,
      subjectId TEXT NOT NULL,
      facultyId TEXT NOT NULL,
      date DATETIME NOT NULL,
      period INTEGER NOT NULL,
      academicYear TEXT NOT NULL,
      status TEXT DEFAULT 'SUBMITTED',
      isDeleted INTEGER DEFAULT 0,
      deletedAt DATETIME,
      isArchived INTEGER DEFAULT 0,
      archivedAt DATETIME,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(classId) REFERENCES classes(id),
      FOREIGN KEY(subjectId) REFERENCES subjects(id),
      FOREIGN KEY(facultyId) REFERENCES faculty(id)
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_attendance_unique ON attendance_sessions (classId, subjectId, date, period) WHERE isDeleted = 0 AND isArchived = 0;

    CREATE TABLE IF NOT EXISTS attendance_records (
      id TEXT PRIMARY KEY,
      sessionId TEXT NOT NULL,
      studentId TEXT NOT NULL,
      status TEXT NOT NULL,
      markedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      remarks TEXT,
      FOREIGN KEY(sessionId) REFERENCES attendance_sessions(id) ON DELETE CASCADE,
      FOREIGN KEY(studentId) REFERENCES students(id)
    );

    CREATE TABLE IF NOT EXISTS attendance_corrections (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      attendanceSessionId TEXT NOT NULL,
      date DATETIME NOT NULL,
      subjectId TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT DEFAULT 'PENDING',
      reviewedBy TEXT,
      reviewNotes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(studentId) REFERENCES students(id),
      FOREIGN KEY(attendanceSessionId) REFERENCES attendance_sessions(id),
      FOREIGN KEY(subjectId) REFERENCES subjects(id),
      FOREIGN KEY(reviewedBy) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS leaves (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      startDate DATETIME NOT NULL,
      endDate DATETIME NOT NULL,
      reason TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      approvedBy TEXT,
      remarks TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(studentId) REFERENCES students(id),
      FOREIGN KEY(approvedBy) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      action TEXT NOT NULL,
      resource TEXT NOT NULL,
      resourceId TEXT,
      previousData TEXT,
      newData TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'INFO',
      isRead INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS settings (
      id TEXT PRIMARY KEY,
      institutionId TEXT UNIQUE,
      minimumAttendancePercentage REAL DEFAULT 75,
      workingDays TEXT DEFAULT '["Monday","Tuesday","Wednesday","Thursday","Friday"]',
      lateEntryRules TEXT DEFAULT '{"allowLateEntry":true,"lateThresholdMinutes":15}',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(institutionId) REFERENCES institutions(id)
    );
  `);

  console.log('SQLite database initialized at', dbPath);
  return db;
};

const getDB = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initDB first.');
  }
  return db;
};

module.exports = { initDB, getDB };
