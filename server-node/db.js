const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");

const DB_FILE = path.join(__dirname, "campus_aura.db");
const FALLBACK_FILE = path.join(__dirname, "campus_db_fallback.json");

let isFallback = false;
let dbInstance = null;
let fallbackStore = {};

// Pre-hash password "password123" to guarantee fast and safe startup
const HASHED_PASSWORD = bcrypt.hashSync("password123", 8);

const initialSeedData = {
  users: [
    { id: 1, email: "student@school.test", username: "student@school.test", password: HASHED_PASSWORD, role: "student", name: "Aarav Mehta" },
    { id: 2, email: "parent@school.test", username: "parent@school.test", password: HASHED_PASSWORD, role: "parent", name: "Mrs. Mehta" },
    { id: 3, email: "teacher@school.test", username: "teacher@school.test", password: HASHED_PASSWORD, role: "teacher", name: "Prof. Sharma" },
    { id: 4, email: "admin@school.test", username: "admin@school.test", password: HASHED_PASSWORD, role: "admin", name: "Greenfield Admin" },
    { id: 5, email: "management@school.test", username: "management@school.test", password: HASHED_PASSWORD, role: "admin", name: "Orbitus Management" }
  ],
  students_parents: [
    { student_id: 1, parent_id: 2 }
  ],
  attendance: [
    { id: 1, student_id: 1, subject: "Mathematics", date: "2026-06-25", status: "Present" },
    { id: 2, student_id: 1, subject: "Physics", date: "2026-06-25", status: "Present" },
    { id: 3, student_id: 1, subject: "English", date: "2026-06-25", status: "Present" },
    { id: 4, student_id: 1, subject: "Computer Science", date: "2026-06-25", status: "Present" },
    { id: 5, student_id: 1, subject: "Physical Education", date: "2026-06-25", status: "Absent" },
    { id: 6, student_id: 1, subject: "Mathematics", date: "2026-06-26", status: "Present" },
    { id: 7, student_id: 1, subject: "Physics", date: "2026-06-26", status: "Present" },
    { id: 8, student_id: 1, subject: "English", date: "2026-06-26", status: "Present" }
  ],
  grades: [
    { id: 1, student_id: 1, subject: "Mathematics", grade: "A", marks: 95, comments: "Strong algebra score. Geometry is excellent." },
    { id: 2, student_id: 1, subject: "Physics", grade: "B+", marks: 87, comments: "Concepts are improving after lab work." },
    { id: 3, student_id: 1, subject: "English", grade: "A-", marks: 91, comments: "Essay structure is clear. Vocabulary range is good." },
    { id: 4, student_id: 1, subject: "Computer Science", grade: "A", marks: 98, comments: "Excellent performance in arrays and data handling." },
    { id: 5, student_id: 1, subject: "History", grade: "B", marks: 80, comments: "Timeline recall is good. Answer framing needs practice." },
    { id: 6, student_id: 1, subject: "Economics", grade: "B+", marks: 88, comments: "Demand and supply diagrams are now more accurate." }
  ],
  notices: [
    { id: 1, title: "Physics lab consent", body: "Parent approval needed before 4:00 PM for tomorrow's practical.", priority: "Action", target_role: "parent", created_at: "2026-06-27T10:00:00Z" },
    { id: 2, title: "Annual day rehearsal", body: "Grade 10 rehearsal starts at 2:30 PM in the auditorium.", priority: "Today", target_role: "student", created_at: "2026-06-27T09:00:00Z" },
    { id: 3, title: "Transport route update", body: "Route B will leave seven minutes earlier from Monday.", priority: "Info", target_role: "all", created_at: "2026-06-26T14:30:00Z" },
    { id: 4, title: "Math recovery worksheet", body: "A targeted practice sheet is ready based on the last quiz.", priority: "Study", target_role: "student", created_at: "2026-06-26T11:00:00Z" }
  ],
  billing: [
    { id: 1, student_id: 1, amount: 1500.0, description: "Term 1 Tuition Fee", status: "Unpaid", due_date: "2026-07-15" },
    { id: 2, student_id: 1, amount: 250.0, description: "Laboratory Fee", status: "Paid", due_date: "2026-06-20" },
    { id: 3, student_id: 1, amount: 120.0, description: "Transport Route B Fee", status: "Unpaid", due_date: "2026-07-05" }
  ],
  chat_messages: [
    { id: 1, sender_name: "Aarav Mehta", message: "Hey everyone! Remember we have our student council meeting tomorrow.", timestamp: "2026-06-27T12:00:00Z" },
    { id: 2, sender_name: "Rohan Shah", message: "Yes, I will prepare the agenda for transit updates.", timestamp: "2026-06-27T12:02:00Z" }
  ],
  moderation_alerts: [
    { id: 1, username: "student@school.test", message: "Let's cheat on physics test", timestamp: "2026-06-27T12:10:00Z" }
  ]
};

function initSqlite() {
  const sqlite3 = require("sqlite3").verbose();
  dbInstance = new sqlite3.Database(DB_FILE);

  return new Promise((resolve, reject) => {
    dbInstance.serialize(() => {
      dbInstance.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT,
        name TEXT
      )`);

      dbInstance.run(`CREATE TABLE IF NOT EXISTS students_parents (
        student_id INTEGER,
        parent_id INTEGER
      )`);

      dbInstance.run(`CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER,
        subject TEXT,
        date TEXT,
        status TEXT
      )`);

      dbInstance.run(`CREATE TABLE IF NOT EXISTS grades (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER,
        subject TEXT,
        grade TEXT,
        marks INTEGER,
        comments TEXT
      )`);

      dbInstance.run(`CREATE TABLE IF NOT EXISTS notices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        body TEXT,
        priority TEXT,
        target_role TEXT,
        created_at TEXT
      )`);

      dbInstance.run(`CREATE TABLE IF NOT EXISTS billing (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER,
        amount REAL,
        description TEXT,
        status TEXT,
        due_date TEXT
      )`);

      dbInstance.run(`CREATE TABLE IF NOT EXISTS chat_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_name TEXT,
        message TEXT,
        timestamp TEXT
      )`);

      dbInstance.run(`CREATE TABLE IF NOT EXISTS moderation_alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT,
        message TEXT,
        timestamp TEXT
      )`);

      // Seed Check
      dbInstance.get("SELECT COUNT(*) as count FROM users", (err, row) => {
        if (err) return reject(err);
        if (row.count === 0) {
          console.log("Database empty, seeding default data...");

          // Seed users
          const stmtUser = dbInstance.prepare("INSERT INTO users (id, email, username, password, role, name) VALUES (?, ?, ?, ?, ?, ?)");
          initialSeedData.users.forEach(u => stmtUser.run(u.id, u.email, u.username, u.password, u.role, u.name));
          stmtUser.finalize();

          // Seed relations
          const stmtSP = dbInstance.prepare("INSERT INTO students_parents (student_id, parent_id) VALUES (?, ?)");
          initialSeedData.students_parents.forEach(sp => stmtSP.run(sp.student_id, sp.parent_id));
          stmtSP.finalize();

          // Seed attendance
          const stmtAtt = dbInstance.prepare("INSERT INTO attendance (id, student_id, subject, date, status) VALUES (?, ?, ?, ?, ?)");
          initialSeedData.attendance.forEach(a => stmtAtt.run(a.id, a.student_id, a.subject, a.date, a.status));
          stmtAtt.finalize();

          // Seed grades
          const stmtGrd = dbInstance.prepare("INSERT INTO grades (id, student_id, subject, grade, marks, comments) VALUES (?, ?, ?, ?, ?, ?)");
          initialSeedData.grades.forEach(g => stmtGrd.run(g.id, g.student_id, g.subject, g.grade, g.marks, g.comments));
          stmtGrd.finalize();

          // Seed notices
          const stmtNot = dbInstance.prepare("INSERT INTO notices (id, title, body, priority, target_role, created_at) VALUES (?, ?, ?, ?, ?, ?)");
          initialSeedData.notices.forEach(n => stmtNot.run(n.id, n.title, n.body, n.priority, n.target_role, n.created_at));
          stmtNot.finalize();

          // Seed billing
          const stmtBill = dbInstance.prepare("INSERT INTO billing (id, student_id, amount, description, status, due_date) VALUES (?, ?, ?, ?, ?, ?)");
          initialSeedData.billing.forEach(b => stmtBill.run(b.id, b.student_id, b.amount, b.description, b.status, b.due_date));
          stmtBill.finalize();

          // Seed chat
          const stmtChat = dbInstance.prepare("INSERT INTO chat_messages (id, sender_name, message, timestamp) VALUES (?, ?, ?, ?)");
          initialSeedData.chat_messages.forEach(cm => stmtChat.run(cm.id, cm.sender_name, cm.message, cm.timestamp));
          stmtChat.finalize();

          // Seed alerts
          const stmtMod = dbInstance.prepare("INSERT INTO moderation_alerts (id, username, message, timestamp) VALUES (?, ?, ?, ?)");
          initialSeedData.moderation_alerts.forEach(ma => stmtMod.run(ma.id, ma.username, ma.message, ma.timestamp));
          stmtMod.finalize();

          console.log("Database seeded successfully.");
        }
        resolve();
      });
    });
  });
}

function initFallback() {
  isFallback = true;
  console.warn("⚠️ SQLite loading failed. Initializing JSON memory store database fallback.");
  if (fs.existsSync(FALLBACK_FILE)) {
    try {
      fallbackStore = JSON.parse(fs.readFileSync(FALLBACK_FILE, "utf8"));
    } catch (e) {
      console.error("Failed to read JSON fallback database. Resetting schema.");
      fallbackStore = initialSeedData;
      saveFallback();
    }
  } else {
    fallbackStore = initialSeedData;
    saveFallback();
  }
}

function saveFallback() {
  try {
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(fallbackStore, null, 2), "utf8");
  } catch (e) {
    console.error("Failed to save JSON fallback store to disk", e);
  }
}

// Database boot sequence
try {
  initSqlite()
    .then(() => console.log("SQLite relational store operational."))
    .catch((err) => {
      console.error("SQLite initialization failed:", err);
      initFallback();
    });
} catch (e) {
  initFallback();
}

// Promise based execution layer
const queryInterface = {
  all: (sql, params = []) => {
    if (isFallback) {
      return new Promise((resolve) => {
        const result = mockQueryRouter(sql, params);
        resolve(JSON.parse(JSON.stringify(result)));
      });
    }

    return new Promise((resolve, reject) => {
      dbInstance.all(sql, params, (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      });
    });
  },

  get: (sql, params = []) => {
    if (isFallback) {
      return new Promise((resolve) => {
        const rows = mockQueryRouter(sql, params);
        resolve(rows.length > 0 ? JSON.parse(JSON.stringify(rows[0])) : null);
      });
    }

    return new Promise((resolve, reject) => {
      dbInstance.get(sql, params, (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  },

  run: (sql, params = []) => {
    if (isFallback) {
      return new Promise((resolve) => {
        const result = mockExecRouter(sql, params);
        resolve(result);
      });
    }

    return new Promise((resolve, reject) => {
      dbInstance.run(sql, params, function (err) {
        if (err) return reject(err);
        resolve({ lastID: this.lastID, changes: this.changes });
      });
    });
  }
};

// JSON Mock Store Parser
function mockQueryRouter(sql, params) {
  const cleanSql = sql.replace(/\s+/g, " ").trim();

  if (cleanSql.includes("SELECT * FROM users WHERE email =") || (cleanSql.includes("SELECT * FROM users WHERE email = ?") && params.length > 0)) {
    const email = params[0] || extractParam(sql);
    return fallbackStore.users.filter(u => u.email === email);
  }
  if (cleanSql.includes("SELECT * FROM users WHERE id =") || (cleanSql.includes("SELECT * FROM users WHERE id = ?") && params.length > 0)) {
    const id = parseInt(params[0] || extractParam(sql));
    return fallbackStore.users.filter(u => u.id === id);
  }
  if (cleanSql.startsWith("SELECT id, email, username, role, name FROM users")) {
    return fallbackStore.users.map(u => ({ id: u.id, email: u.email, username: u.username, role: u.role, name: u.name }));
  }
  if (cleanSql.startsWith("SELECT * FROM users")) {
    return fallbackStore.users;
  }
  if (cleanSql.includes("SELECT * FROM attendance WHERE student_id = ?") || cleanSql.includes("SELECT * FROM attendance WHERE student_id =")) {
    const id = parseInt(params[0] || extractParam(sql));
    return fallbackStore.attendance.filter(a => a.student_id === id);
  }
  if (cleanSql.includes("SELECT a.*, u.name as student_name FROM attendance a JOIN users u ON a.student_id = u.id")) {
    return fallbackStore.attendance.map(a => {
      const u = fallbackStore.users.find(usr => usr.id === a.student_id);
      return { ...a, student_name: u ? u.name : `Student ${a.student_id}` };
    });
  }
  if (cleanSql.includes("SELECT * FROM students_parents WHERE parent_id = ?")) {
    return fallbackStore.students_parents.filter(sp => sp.parent_id === parseInt(params[0]));
  }
  if (cleanSql.includes("SELECT * FROM grades WHERE student_id = ?") || cleanSql.includes("SELECT * FROM grades WHERE student_id =")) {
    const id = parseInt(params[0] || extractParam(sql));
    return fallbackStore.grades.filter(g => g.student_id === id);
  }
  if (cleanSql.includes("SELECT g.*, u.name as student_name FROM grades g JOIN users u ON g.student_id = u.id")) {
    return fallbackStore.grades.map(g => {
      const u = fallbackStore.users.find(usr => usr.id === g.student_id);
      return { ...g, student_name: u ? u.name : `Student ${g.student_id}` };
    });
  }
  if (cleanSql.startsWith("SELECT * FROM notices")) {
    return fallbackStore.notices;
  }
  if (cleanSql.includes("SELECT * FROM billing WHERE student_id = ?") || cleanSql.includes("SELECT * FROM billing WHERE student_id =")) {
    const id = parseInt(params[0] || extractParam(sql));
    return fallbackStore.billing.filter(b => b.student_id === id);
  }
  if (cleanSql.includes("SELECT b.*, u.name as student_name FROM billing b JOIN users u ON b.student_id = u.id")) {
    return fallbackStore.billing.map(b => {
      const u = fallbackStore.users.find(usr => usr.id === b.student_id);
      return { ...b, student_name: u ? u.name : `Student ${b.student_id}` };
    });
  }
  if (cleanSql.includes("SELECT * FROM billing WHERE id = ?")) {
    return fallbackStore.billing.filter(b => b.id === parseInt(params[0]));
  }
  if (cleanSql.startsWith("SELECT * FROM chat_messages")) {
    return fallbackStore.chat_messages;
  }
  if (cleanSql.startsWith("SELECT * FROM moderation_alerts")) {
    return fallbackStore.moderation_alerts;
  }

  return [];
}

function mockExecRouter(sql, params) {
  const cleanSql = sql.replace(/\s+/g, " ").trim();

  if (cleanSql.startsWith("INSERT INTO users")) {
    const id = fallbackStore.users.length > 0 ? Math.max(...fallbackStore.users.map(u => u.id)) + 1 : 1;
    fallbackStore.users.push({ id, email: params[0], username: params[1], password: params[2], role: params[3], name: params[4] });
    saveFallback();
    return { lastID: id, changes: 1 };
  }
  if (cleanSql.startsWith("INSERT INTO students_parents")) {
    fallbackStore.students_parents.push({ student_id: params[0], parent_id: params[1] });
    saveFallback();
    return { lastID: null, changes: 1 };
  }
  if (cleanSql.startsWith("INSERT INTO attendance")) {
    const id = fallbackStore.attendance.length > 0 ? Math.max(...fallbackStore.attendance.map(a => a.id)) + 1 : 1;
    fallbackStore.attendance.push({ id, student_id: params[0], subject: params[1], date: params[2], status: params[3] });
    saveFallback();
    return { lastID: id, changes: 1 };
  }
  if (cleanSql.startsWith("INSERT INTO grades")) {
    const id = fallbackStore.grades.length > 0 ? Math.max(...fallbackStore.grades.map(g => g.id)) + 1 : 1;
    
    // update if exists
    const existing = fallbackStore.grades.find(g => g.student_id === params[0] && g.subject === params[1]);
    if (existing) {
      existing.grade = params[2];
      existing.marks = params[3];
      existing.comments = params[4];
      saveFallback();
      return { lastID: existing.id, changes: 1 };
    }

    fallbackStore.grades.push({ id, student_id: params[0], subject: params[1], grade: params[2], marks: params[3], comments: params[4] });
    saveFallback();
    return { lastID: id, changes: 1 };
  }
  if (cleanSql.startsWith("INSERT INTO notices")) {
    const id = fallbackStore.notices.length > 0 ? Math.max(...fallbackStore.notices.map(n => n.id)) + 1 : 1;
    fallbackStore.notices.push({ id, title: params[0], body: params[1], priority: params[2], target_role: params[3], created_at: params[4] });
    saveFallback();
    return { lastID: id, changes: 1 };
  }
  if (cleanSql.startsWith("INSERT INTO billing")) {
    const id = fallbackStore.billing.length > 0 ? Math.max(...fallbackStore.billing.map(b => b.id)) + 1 : 1;
    fallbackStore.billing.push({ id, student_id: params[0], amount: params[1], description: params[2], status: params[3], due_date: params[4] });
    saveFallback();
    return { lastID: id, changes: 1 };
  }
  if (cleanSql.startsWith("UPDATE billing SET status =")) {
    const status = params[0];
    const id = params[1];
    const item = fallbackStore.billing.find(b => b.id === id);
    if (item) {
      item.status = status;
      saveFallback();
      return { lastID: id, changes: 1 };
    }
    return { lastID: null, changes: 0 };
  }
  if (cleanSql.startsWith("INSERT INTO chat_messages")) {
    const id = fallbackStore.chat_messages.length > 0 ? Math.max(...fallbackStore.chat_messages.map(c => c.id)) + 1 : 1;
    fallbackStore.chat_messages.push({ id, sender_name: params[0], message: params[1], timestamp: params[2] });
    saveFallback();
    return { lastID: id, changes: 1 };
  }
  if (cleanSql.startsWith("INSERT INTO moderation_alerts")) {
    const id = fallbackStore.moderation_alerts.length > 0 ? Math.max(...fallbackStore.moderation_alerts.map(m => m.id)) + 1 : 1;
    fallbackStore.moderation_alerts.push({ id, username: params[0], message: params[1], timestamp: params[2] });
    saveFallback();
    return { lastID: id, changes: 1 };
  }
  if (cleanSql.startsWith("DELETE FROM users WHERE id =")) {
    const id = params[0];
    const lenBefore = fallbackStore.users.length;
    fallbackStore.users = fallbackStore.users.filter(u => u.id !== id);
    saveFallback();
    return { lastID: null, changes: lenBefore - fallbackStore.users.length };
  }

  return { lastID: null, changes: 0 };
}

function extractParam(sql) {
  const match = sql.match(/=\s*['"]?([^'"]+)['"]?/);
  return match ? match[1] : null;
}

module.exports = queryInterface;
