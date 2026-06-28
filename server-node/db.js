const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const { Pool } = require("pg");

const DB_FILE = path.join(__dirname, "campus_aura.db");
const FALLBACK_FILE = path.join(__dirname, "campus_db_fallback.json");

let dbMode = "bootstrapping"; // "postgres", "sqlite", "fallback", "bootstrapping"
let pgPool = null;
let sqliteDb = null;
let fallbackStore = {};

let resolveDbReady;
const dbReadyPromise = new Promise(resolve => {
  resolveDbReady = resolve;
});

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

// SQL query placeholder translator (? -> $1)
function translateSql(sql) {
  if (dbMode !== "postgres") return sql;
  let index = 1;
  return sql.replace(/\?/g, () => `$${index++}`);
}

// Table creation script translator
function translateSchema(sql) {
  if (dbMode !== "postgres") return sql;
  // Translate AUTOINCREMENT and types to Postgres standard
  return sql
    .replace(/INTEGER PRIMARY KEY AUTOINCREMENT/g, "SERIAL PRIMARY KEY")
    .replace(/REAL/g, "DOUBLE PRECISION");
}

async function initPostgres() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable missing.");
  }

  console.log("Found DATABASE_URL. Attempting to bind to Render cloud database...");
  pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false } // Required for cloud providers like Neon / Render
  });

  // Verify connection
  const client = await pgPool.connect();
  client.release();
  dbMode = "postgres";
  console.log("🚀 Connected to Render PostgreSQL Database.");
  resolveDbReady(); // Resolve promise early to avoid deadlock during executeSchema/seeding

  // Build tables
  await executeSchema();
  await seedDatabaseIfEmpty();
}

function initSqlite() {
  const sqlite3 = require("sqlite3").verbose();
  sqliteDb = new sqlite3.Database(DB_FILE);
  dbMode = "sqlite";
  console.log("Connected to local SQLite Database.");
  resolveDbReady(); // Resolve promise early to avoid deadlock during executeSchema/seeding

  return new Promise((resolve, reject) => {
    sqliteDb.serialize(async () => {
      try {
        await executeSchema();
        await seedDatabaseIfEmpty();
        resolve();
      } catch (e) {
        reject(e);
      }
    });
  });
}

function initFallback() {
  dbMode = "fallback";
  console.warn("⚠️ SQLite/Postgres unavailable. Falling back to JSON memory store database.");
  resolveDbReady(); // Resolve promise early
  
  if (fs.existsSync(FALLBACK_FILE)) {
    try {
      fallbackStore = JSON.parse(fs.readFileSync(FALLBACK_FILE, "utf8"));
    } catch (e) {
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
    console.error("Failed to write JSON fallback file", e);
  }
}

async function executeSchema() {
  const ddlStatements = [
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT,
      name TEXT,
      totp_secret TEXT,
      totp_enabled INTEGER DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS passkeys (
      id TEXT PRIMARY KEY,
      user_id INTEGER,
      public_key TEXT,
      counter INTEGER,
      transports TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS students_parents (
      student_id INTEGER,
      parent_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      subject TEXT,
      date TEXT,
      status TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS grades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      subject TEXT,
      grade TEXT,
      marks INTEGER,
      comments TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      body TEXT,
      priority TEXT,
      target_role TEXT,
      created_at TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS billing (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      amount REAL,
      description TEXT,
      status TEXT,
      due_date TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_name TEXT,
      message TEXT,
      timestamp TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS moderation_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT,
      message TEXT,
      timestamp TEXT
    )`
  ];

  for (let ddl of ddlStatements) {
    const query = translateSchema(ddl);
    if (dbMode === "postgres") {
      await pgPool.query(query);
    } else {
      await new Promise((res, rej) => {
        sqliteDb.run(query, (err) => err ? rej(err) : res());
      });
    }
  }
}

async function seedDatabaseIfEmpty() {
  const usersCount = await queryInterface.get("SELECT COUNT(*) as count FROM users");
  if (parseInt(usersCount.count) === 0) {
    console.log("Database empty. Seeding defaults...");

    // Seed users
    for (const u of initialSeedData.users) {
      await queryInterface.run(
        "INSERT INTO users (id, email, username, password, role, name) VALUES (?, ?, ?, ?, ?, ?)",
        [u.id, u.email, u.username, u.password, u.role, u.name]
      );
    }

    // Seed student parent mapping
    for (const sp of initialSeedData.students_parents) {
      await queryInterface.run(
        "INSERT INTO students_parents (student_id, parent_id) VALUES (?, ?)",
        [sp.student_id, sp.parent_id]
      );
    }

    // Seed attendance logs
    for (const a of initialSeedData.attendance) {
      await queryInterface.run(
        "INSERT INTO attendance (id, student_id, subject, date, status) VALUES (?, ?, ?, ?, ?)",
        [a.id, a.student_id, a.subject, a.date, a.status]
      );
    }

    // Seed grades logs
    for (const g of initialSeedData.grades) {
      await queryInterface.run(
        "INSERT INTO grades (id, student_id, subject, grade, marks, comments) VALUES (?, ?, ?, ?, ?, ?)",
        [g.id, g.student_id, g.subject, g.grade, g.marks, g.comments]
      );
    }

    // Seed notice bulletins
    for (const n of initialSeedData.notices) {
      await queryInterface.run(
        "INSERT INTO notices (id, title, body, priority, target_role, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        [n.id, n.title, n.body, n.priority, n.target_role, n.created_at]
      );
    }

    // Seed bills invoices
    for (const b of initialSeedData.billing) {
      await queryInterface.run(
        "INSERT INTO billing (id, student_id, amount, description, status, due_date) VALUES (?, ?, ?, ?, ?, ?)",
        [b.id, b.student_id, b.amount, b.description, b.status, b.due_date]
      );
    }

    // Seed chat discussion records
    for (const cm of initialSeedData.chat_messages) {
      await queryInterface.run(
        "INSERT INTO chat_messages (id, sender_name, message, timestamp) VALUES (?, ?, ?, ?)",
        [cm.id, cm.sender_name, cm.message, cm.timestamp]
      );
    }

    // Seed moderation checks
    for (const ma of initialSeedData.moderation_alerts) {
      await queryInterface.run(
        "INSERT INTO moderation_alerts (id, username, message, timestamp) VALUES (?, ?, ?, ?)",
        [ma.id, ma.username, ma.message, ma.timestamp]
      );
    }

    console.log("Database seeded successfully.");
  }
}

// Initial Boot Runner
async function bootstrap() {
  try {
    await initPostgres();
  } catch (pgError) {
    console.warn("Postgres binding failed:", pgError.message);
    try {
      await initSqlite();
    } catch (sqliteError) {
      console.warn("SQLite binding failed:", sqliteError.message);
      initFallback();
    }
  }
}

bootstrap();

// Async Query Wrapper Interfaces
const queryInterface = {
  all: async (sql, params = []) => {
    await dbReadyPromise;
    const query = translateSql(sql);

    if (dbMode === "postgres") {
      return pgPool.query(query, params).then(res => res.rows);
    }

    if (dbMode === "sqlite") {
      return new Promise((res, rej) => {
        sqliteDb.all(query, params, (err, rows) => err ? rej(err) : res(rows));
      });
    }

    // fallback
    return new Promise((res) => {
      const rows = mockQueryRouter(sql, params);
      res(JSON.parse(JSON.stringify(rows)));
    });
  },

  get: async (sql, params = []) => {
    await dbReadyPromise;
    const query = translateSql(sql);

    if (dbMode === "postgres") {
      return pgPool.query(query, params).then(res => res.rows[0] || null);
    }

    if (dbMode === "sqlite") {
      return new Promise((res, rej) => {
        sqliteDb.get(query, params, (err, row) => err ? rej(err) : res(row));
      });
    }

    // fallback
    return new Promise((res) => {
      const rows = mockQueryRouter(sql, params);
      res(rows.length > 0 ? JSON.parse(JSON.stringify(rows[0])) : null);
    });
  },

  run: async (sql, params = []) => {
    await dbReadyPromise;
    const query = translateSql(sql);

    if (dbMode === "postgres") {
      // In Postgres, INSERT commands can support RETURNING id to match lastID behavior.
      // If we insert, append RETURNING id (unless inserting into students_parents which lacks an id column)
      let pgQuery = query;
      const isInsert = pgQuery.trim().toUpperCase().startsWith("INSERT INTO");
      const isStudentsParents = pgQuery.toLowerCase().includes("students_parents");
      if (isInsert && !pgQuery.toUpperCase().includes("RETURNING") && !isStudentsParents) {
        pgQuery += " RETURNING id";
      }

      return pgPool.query(pgQuery, params).then(res => {
        const lastID = (res.rows && res.rows[0]) ? res.rows[0].id : null;
        return { lastID, changes: res.rowCount };
      });
    }

    if (dbMode === "sqlite") {
      return new Promise((res, rej) => {
        sqliteDb.run(query, params, function (err) {
          if (err) return rej(err);
          res({ lastID: this.lastID, changes: this.changes });
        });
      });
    }

    // fallback
    return new Promise((res) => {
      const result = mockExecRouter(sql, params);
      res(result);
    });
  }
};

// Fallback Mock Routers (Identical to previous implementation)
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
