const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const { Pool } = require("pg");

const DB_FILE = path.join(__dirname, "orbitus.db");
const FALLBACK_FILE = path.join(__dirname, "orbitus_db_fallback.json");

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
  organizations: [
    { id: 1, name: "Greenfield Public School", slug: "greenfield", plan: "Growth", status: "Active", created_at: "2026-06-01T00:00:00Z" },
    { id: 2, name: "Alpine Academics", slug: "alpine", plan: "Free", status: "Active", created_at: "2026-06-15T00:00:00Z" }
  ],
  users: [
    { id: 1, email: "student@school.test", username: "student@school.test", password: HASHED_PASSWORD, role: "student", name: "Aarav Mehta", org_id: 1 },
    { id: 2, email: "parent@school.test", username: "parent@school.test", password: HASHED_PASSWORD, role: "parent", name: "Mrs. Mehta", org_id: 1 },
    { id: 3, email: "teacher@school.test", username: "teacher@school.test", password: HASHED_PASSWORD, role: "teacher", name: "Prof. Sharma", org_id: 1 },
    { id: 4, email: "admin@school.test", username: "admin@school.test", password: HASHED_PASSWORD, role: "admin", name: "Greenfield Admin", org_id: 1 },
    { id: 5, email: "management@school.test", username: "management@school.test", password: HASHED_PASSWORD, role: "admin", name: "Orbitus Management", org_id: 1 }
  ],
  students_parents: [
    { student_id: 1, parent_id: 2, org_id: 1 }
  ],
  attendance: [
    { id: 1, student_id: 1, subject: "Mathematics", date: "2026-06-25", status: "Present", org_id: 1 },
    { id: 2, student_id: 1, subject: "Physics", date: "2026-06-25", status: "Present", org_id: 1 },
    { id: 3, student_id: 1, subject: "English", date: "2026-06-25", status: "Present", org_id: 1 },
    { id: 4, student_id: 1, subject: "Computer Science", date: "2026-06-25", status: "Present", org_id: 1 },
    { id: 5, student_id: 1, subject: "Physical Education", date: "2026-06-25", status: "Absent", org_id: 1 },
    { id: 6, student_id: 1, subject: "Mathematics", date: "2026-06-26", status: "Present", org_id: 1 },
    { id: 7, student_id: 1, subject: "Physics", date: "2026-06-26", status: "Present", org_id: 1 },
    { id: 8, student_id: 1, subject: "English", date: "2026-06-26", status: "Present", org_id: 1 }
  ],
  grades: [
    { id: 1, student_id: 1, subject: "Mathematics", grade: "A", marks: 95, comments: "Strong algebra score. Geometry is excellent.", org_id: 1 },
    { id: 2, student_id: 1, subject: "Physics", grade: "B+", marks: 87, comments: "Concepts are improving after lab work.", org_id: 1 },
    { id: 3, student_id: 1, subject: "English", grade: "A-", marks: 91, comments: "Essay structure is clear. Vocabulary range is good.", org_id: 1 },
    { id: 4, student_id: 1, subject: "Computer Science", grade: "A", marks: 98, comments: "Excellent performance in arrays and data handling.", org_id: 1 },
    { id: 5, student_id: 1, subject: "History", grade: "B", marks: 80, comments: "Timeline recall is good. Answer framing needs practice.", org_id: 1 },
    { id: 6, student_id: 1, subject: "Economics", grade: "B+", marks: 88, comments: "Demand and supply diagrams are now more accurate.", org_id: 1 }
  ],
  notices: [
    { id: 1, title: "Physics lab consent", body: "Parent approval needed before 4:00 PM for tomorrow's practical.", priority: "Action", target_role: "parent", created_at: "2026-06-27T10:00:00Z", org_id: 1 },
    { id: 2, title: "Annual day rehearsal", body: "Grade 10 rehearsal starts at 2:30 PM in the auditorium.", priority: "Today", target_role: "student", created_at: "2026-06-27T09:00:00Z", org_id: 1 },
    { id: 3, title: "Transport route update", body: "Route B will leave seven minutes earlier from Monday.", priority: "Info", target_role: "all", created_at: "2026-06-26T14:30:00Z", org_id: 1 },
    { id: 4, title: "Math recovery worksheet", body: "A targeted practice sheet is ready based on the last quiz.", priority: "Study", target_role: "student", created_at: "2026-06-26T11:00:00Z", org_id: 1 }
  ],
  billing: [
    { id: 1, student_id: 1, amount: 1500.0, description: "Term 1 Tuition Fee", status: "Unpaid", due_date: "2026-07-15", org_id: 1 },
    { id: 2, student_id: 1, amount: 250.0, description: "Laboratory Fee", status: "Paid", due_date: "2026-06-20", org_id: 1 },
    { id: 3, student_id: 1, amount: 120.0, description: "Transport Route B Fee", status: "Unpaid", due_date: "2026-07-05", org_id: 1 }
  ],
  chat_messages: [
    { id: 1, sender_name: "Aarav Mehta", message: "Hey everyone! Remember we have our student council meeting tomorrow.", timestamp: "2026-06-27T12:00:00Z", org_id: 1 },
    { id: 2, sender_name: "Rohan Shah", message: "Yes, I will prepare the agenda for transit updates.", timestamp: "2026-06-27T12:02:00Z", org_id: 1 }
  ],
  moderation_alerts: [
    { id: 1, username: "student@school.test", message: "Let's cheat on physics test", timestamp: "2026-06-27T12:10:00Z", org_id: 1 }
  ],
  student_files: [
    { id: 1, student_id: 1, filename: "maths_formula_sheet.pdf", filesize: "1.2 MB", uploaded_at: "2026-06-27T10:00:00Z", org_id: 1 }
  ],
  timetables: [
    { id: 1, subject: "Mathematics (Calculus)", start_time: "09:00", end_time: "10:15", room: "Room 3B", org_id: 1 },
    { id: 2, subject: "Physics (Wave Optics)", start_time: "10:30", end_time: "11:45", room: "Lab 2", org_id: 1 }
  ],
  transit_telemetry: [
    { id: 1, route: "Route B (No. MH-12-PQ-9087)", lat: 18.5204, lng: 73.8567, conductor: "Rajesh Kumar", driver: "Mohan Lal", updated_at: "2026-06-27T12:00:00Z", org_id: 1 }
  ],
  visitor_passes: [],
  leave_requests: [
    { id: 1, student_id: 1, reason: "Fever clinic checkup", date: "2026-07-19", status: "Pending", org_id: 1 }
  ],
  payroll_stubs: [
    { id: 1, user_id: 3, month: "June 2026", amount: 45000.0, status: "Credited", org_id: 1 }
  ],
  platform_configs: [
    { id: 1, config_key: "banned_words", config_value: "cheat,hack,spam", org_id: 1 },
    { id: 2, config_key: "bus_routes", config_value: "Route A: Camp -> City Center, Route B: North Zone -> High School", org_id: 1 }
  ],
  assessments: [
    { id: 1, subject: "Mathematics", score: 95.0, max_score: 100.0, exam_date: "2026-06-15", student_id: 1, org_id: 1 },
    { id: 2, subject: "Physics", score: 87.0, max_score: 100.0, exam_date: "2026-06-18", student_id: 1, org_id: 1 }
  ],
  activities: [
    { id: 1, title: "Robotics Club Workshop", category: "Science & Tech", schedule_time: "Fridays 3:30 PM", organizer: "Prof. Sharma", org_id: 1 },
    { id: 2, title: "Inter-School Basketball Tournament", category: "Sports", schedule_time: "Saturdays 9:00 AM", organizer: "Coach David", org_id: 1 }
  ],
  mentorships: [
    { id: 1, mentor_name: "Prof. Sharma", student_id: 1, topic: "Calculus & Advanced Physics Prep", status: "Active", org_id: 1 }
  ],
  pta_meetings: [
    { id: 1, title: "Q3 Parent-Teacher Interaction", meeting_date: "2026-08-10", notes: "Reviewing mid-term academic scores and sports progress.", status: "Scheduled", org_id: 1 }
  ],
  discipline_logs: [
    { id: 1, student_name: "Aarav Mehta", incident: "Punctuality Commendation", action_taken: "Positive Note Recorded", date: "2026-06-20", org_id: 1 }
  ],
  marketing_campaigns: [
    { id: 1, campaign_name: "Academic Year 2026-27 Admissions Drive", lead_count: 142, conversion_rate: "34%", status: "Active", org_id: 1 }
  ],
  ecertificates: [
    { id: 1, recipient_name: "Aarav Mehta", certificate_title: "Excellence in Mathematics & Logic", issue_date: "2026-05-30", cert_code: "CERT-ORB-2026-001", org_id: 1 }
  ],
  feed_posts: [
    { id: 1, author_name: "Greenfield Admin", content: "Welcome to the new semester! Check your daily timetables and report card portals.", category: "Announcement", posted_at: "2026-06-25T08:00:00Z", org_id: 1 }
  ],
  medical_histories: [
    { id: 1, student_id: 1, blood_group: "O+", allergies: "Dust, Peanuts", emergency_contact: "+91 98765 43210", medical_notes: "Fitness clearance verified for sports fair.", org_id: 1 }
  ],
  reminders: [
    { id: 1, title: "Library Book Return: Physics Volume II", category: "Book Return", due_date: "2026-08-02", status: "Pending", org_id: 1 },
    { id: 2, title: "Half-Day Notice: Independence Day Rehearsal", category: "Half Day", due_date: "2026-08-14", status: "Upcoming", org_id: 1 }
  ],
  ward_payment_requests: [
    { id: 1, parent_id: 2, student_id: 1, title: "Science Exhibition Excursion Fee", amount: 450.0, status: "Willingness Signed", due_date: "2026-08-08", org_id: 1 }
  ],
  student_council: [
    { id: 1, member_name: "Aarav Mehta", role: "Head Boy & Transit Lead", proposal_title: "Extend Library Hours during Exam Weeks", votes_count: 84, status: "Active Proposal", org_id: 1 }
  ],
  school_gallery: [
    { id: 1, title: "Annual Science & Tech Fair 2026", image_url: "https://images.unsplash.com/photo-1564069114553-74154c72724a?auto=format&fit=crop&w=600&q=80", category: "Events", event_date: "2026-06-20", org_id: 1 },
    { id: 2, title: "Inter-School Basketball Finals", image_url: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=600&q=80", category: "Sports", event_date: "2026-06-22", org_id: 1 }
  ],
  privacy_settings: [
    { id: 1, user_id: 1, show_last_seen: 1, show_profile_pic: 1, allow_direct_messages: 1, org_id: 1 }
  ],
  activity_log: [
    { id: 1, user_id: 1, user_name: "Greenfield Admin", action: "system_boot", target: "platform", details: "Orbitus SaaS platform initialized successfully.", timestamp: "2026-06-25T08:00:00Z", org_id: 1 }
  ],
  user_gamification: [
    { id: 1, user_id: 1, xp: 450, rank: "Novice Operator", streak_days: 7, badges: "Early Adopter,Focus Master", reputation: 98, org_id: 1 }
  ],
  study_sprints: [
    { id: 1, user_id: 1, duration_mins: 25, xp_earned: 50, topic: "Calculus Unit III Revision", timestamp: "2026-07-28T10:00:00Z", org_id: 1 }
  ],
  study_pods: [
    { id: 1, name: "Quantum Physics Faction", vibe: "Deep Work", owner_id: 1, member_count: 4, description: "Advanced physics problem solving and formula verification.", org_id: 1 },
    { id: 2, name: "CBSE Math Mastery Pod", vibe: "Sprint Study", owner_id: 1, member_count: 6, description: "Daily 25m sprint sessions for exam preparation.", org_id: 1 }
  ],
  vault_items: [
    { id: 1, user_id: 1, item_type: "pdf", title: "Physics Formula Sheet v2.1", content: "https://example.com/vault/physics.pdf", org_id: 1 }
  ],

  /* ── NEW SEED DATA ───────────────────────────────────────── */
  exam_schedule: [
    { id: 1, subject: "Mathematics",     exam_type: "Mid-Term",  exam_date: "2026-09-22", start_time: "09:00", end_time: "11:00", room: "Room 3B",  max_marks: 100, invigilator: "Prof. Sharma",  notes: "Bring scientific calculator.", org_id: 1 },
    { id: 2, subject: "Physics",         exam_type: "Mid-Term",  exam_date: "2026-09-23", start_time: "09:00", end_time: "11:00", room: "Lab 2",     max_marks: 100, invigilator: "Prof. Sharma",  notes: "Practical component included.", org_id: 1 },
    { id: 3, subject: "English",         exam_type: "Mid-Term",  exam_date: "2026-09-24", start_time: "10:00", end_time: "12:00", room: "Hall A",    max_marks: 80,  invigilator: "Ms. Priya",     notes: "Essay and comprehension.", org_id: 1 },
    { id: 4, subject: "Computer Science",exam_type: "Unit Test", exam_date: "2026-09-26", start_time: "11:00", end_time: "12:00", room: "Comp Lab",  max_marks: 50,  invigilator: "Mr. Verma",     notes: "Practical + theory.", org_id: 1 },
    { id: 5, subject: "History",         exam_type: "Unit Test", exam_date: "2026-09-27", start_time: "09:00", end_time: "10:00", room: "Room 2A",   max_marks: 50,  invigilator: "Ms. Raina",     notes: "Chapters 4–7.", org_id: 1 }
  ],

  homework_assignments: [
    { id: 1, subject: "Mathematics",      title: "Differentiation Practice Set — 20 Problems",  description: "Solve all problems from Ex 5.3 and Ex 5.4 of NCERT. Show all steps.", assigned_by: "Prof. Sharma",  due_date: "2026-09-18", class_section: "Grade 10", priority: "High",   org_id: 1 },
    { id: 2, subject: "Physics",          title: "Wave Optics Summary Notes",                    description: "Prepare handwritten summary of Chapter 10. Include diagrams of Young's experiment.", assigned_by: "Prof. Sharma",  due_date: "2026-09-17", class_section: "Grade 10", priority: "Normal", org_id: 1 },
    { id: 3, subject: "English",          title: "Book Review: Wings of Fire",                   description: "Write a 400-word review covering theme, character, and your personal opinion.", assigned_by: "Ms. Priya",    due_date: "2026-09-20", class_section: "Grade 10", priority: "Normal", org_id: 1 },
    { id: 4, subject: "Computer Science", title: "Python Sorting Algorithm Lab",                  description: "Implement Bubble Sort, Selection Sort, and Merge Sort. Submit .py files.", assigned_by: "Mr. Verma",     due_date: "2026-09-16", class_section: "Grade 10", priority: "High",   org_id: 1 },
    { id: 5, subject: "History",          title: "Timeline: Indian Independence Movement",        description: "Create a detailed timeline from 1857 to 1947 with 15+ key events.", assigned_by: "Ms. Raina",     due_date: "2026-09-19", class_section: "Grade 10", priority: "Low",    org_id: 1 }
  ],

  homework_submissions: [
    { id: 1, homework_id: 1, student_id: 1, status: "Submitted", submitted_at: "2026-09-16T18:30:00Z", remarks: "All 20 problems attempted.", org_id: 1 },
    { id: 2, homework_id: 4, student_id: 1, status: "Submitted", submitted_at: "2026-09-15T20:00:00Z", remarks: "All three algorithms implemented and tested.", org_id: 1 }
  ],

  fee_structures: [
    { id: 1, fee_name: "Annual Tuition Fee",           category: "Tuition",   amount: 42000.00, frequency: "Annual",    applicable_class: "All",      due_month: "April",  is_optional: 0, org_id: 1 },
    { id: 2, fee_name: "Term 1 Tuition",               category: "Tuition",   amount: 15000.00, frequency: "Term",      applicable_class: "All",      due_month: "June",   is_optional: 0, org_id: 1 },
    { id: 3, fee_name: "Term 2 Tuition",               category: "Tuition",   amount: 15000.00, frequency: "Term",      applicable_class: "All",      due_month: "October",is_optional: 0, org_id: 1 },
    { id: 4, fee_name: "Term 3 Tuition",               category: "Tuition",   amount: 12000.00, frequency: "Term",      applicable_class: "All",      due_month: "January",is_optional: 0, org_id: 1 },
    { id: 5, fee_name: "Route A Bus Service",           category: "Transport", amount: 8400.00,  frequency: "Annual",    applicable_class: "All",      due_month: "April",  is_optional: 1, org_id: 1 },
    { id: 6, fee_name: "Route B Bus Service",           category: "Transport", amount: 7200.00,  frequency: "Annual",    applicable_class: "All",      due_month: "April",  is_optional: 1, org_id: 1 },
    { id: 7, fee_name: "Physics Practical Lab Fee",    category: "Lab",       amount: 1200.00,  frequency: "Annual",    applicable_class: "Grade 10", due_month: "June",   is_optional: 0, org_id: 1 },
    { id: 8, fee_name: "Computer Lab Fee",             category: "Lab",       amount: 900.00,   frequency: "Annual",    applicable_class: "Grade 10", due_month: "June",   is_optional: 0, org_id: 1 },
    { id: 9, fee_name: "Annual Sports & Activity Fee", category: "Other",     amount: 2000.00,  frequency: "Annual",    applicable_class: "All",      due_month: "April",  is_optional: 0, org_id: 1 },
    { id: 10,fee_name: "Student Council Fund",          category: "Other",     amount: 300.00,   frequency: "Annual",    applicable_class: "All",      due_month: "April",  is_optional: 1, org_id: 1 }
  ],

  parent_reports: [
    { id: 1, student_id: 1, term: "Term 1 2026", academic_year: "2026-27", overall_grade: "A", overall_marks: 91.7, attendance_percent: 94.6, teacher_remarks: "Aarav has shown consistent improvement across all subjects. Excellent performance in Mathematics and Computer Science. Needs to focus on History essay framing.", principal_remarks: "A hardworking and disciplined student. Keep up the excellent work!", generated_at: "2026-09-01T08:00:00Z", is_published: 1, org_id: 1 }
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

  // Sync auto-increment sequences for Postgres manually seeded tables
  const serialTables = ["users", "attendance", "grades", "notices", "billing", "chat_messages", "moderation_alerts", "student_files", "timetables", "transit_telemetry", "visitor_passes", "leave_requests", "payroll_stubs", "platform_configs"];
  for (const t of serialTables) {
    try {
      await pgPool.query(`SELECT setval('${t}_id_seq', COALESCE((SELECT MAX(id) FROM ${t}), 0) + 1, false)`);
    } catch (e) {
      console.warn(`Failed resetting sequence for table ${t}:`, e.message);
    }
  }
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
    `CREATE TABLE IF NOT EXISTS organizations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      plan TEXT DEFAULT 'Free',
      status TEXT DEFAULT 'Active',
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS tenant_billing (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER,
      amount REAL,
      status TEXT DEFAULT 'Unpaid',
      due_date TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT,
      name TEXT,
      totp_secret TEXT,
      totp_enabled INTEGER DEFAULT 0,
      org_id INTEGER,
      transport_option TEXT DEFAULT 'Route B Bus'
    )`,
    `CREATE TABLE IF NOT EXISTS passkeys (
      id TEXT PRIMARY KEY,
      user_id INTEGER,
      public_key TEXT,
      counter INTEGER,
      transports TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS students_parents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      parent_id INTEGER NOT NULL,
      org_id INTEGER NOT NULL DEFAULT 1,
      UNIQUE(student_id, parent_id)
    )`,
    `CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      subject TEXT,
      date TEXT,
      status TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS grades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      subject TEXT,
      grade TEXT,
      marks INTEGER,
      comments TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      body TEXT,
      priority TEXT,
      target_role TEXT,
      created_at TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS billing (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      amount REAL,
      description TEXT,
      status TEXT,
      due_date TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_name TEXT,
      message TEXT,
      timestamp TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS moderation_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT,
      message TEXT,
      timestamp TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS student_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      filename TEXT,
      filesize TEXT,
      uploaded_at TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS timetables (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT,
      start_time TEXT,
      end_time TEXT,
      room TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS transit_telemetry (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route TEXT,
      lat REAL,
      lng REAL,
      conductor TEXT,
      driver TEXT,
      updated_at TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS visitor_passes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parent_id INTEGER,
      visitor_name TEXT,
      purpose TEXT,
      visit_date TEXT,
      status TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS leave_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      reason TEXT,
      date TEXT,
      status TEXT DEFAULT 'Pending',
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS payroll_stubs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      month TEXT,
      amount REAL,
      status TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS platform_configs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      config_key TEXT,
      config_value TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT,
      score REAL,
      max_score REAL,
      exam_date TEXT,
      student_id INTEGER,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      category TEXT,
      schedule_time TEXT,
      organizer TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS mentorships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mentor_name TEXT,
      student_id INTEGER,
      topic TEXT,
      status TEXT DEFAULT 'Active',
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS pta_meetings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      meeting_date TEXT,
      notes TEXT,
      status TEXT DEFAULT 'Scheduled',
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS discipline_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_name TEXT,
      incident TEXT,
      action_taken TEXT,
      date TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS marketing_campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campaign_name TEXT,
      lead_count INTEGER,
      conversion_rate TEXT,
      status TEXT DEFAULT 'Active',
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS ecertificates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipient_name TEXT,
      certificate_title TEXT,
      issue_date TEXT,
      cert_code TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS feed_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_name TEXT,
      content TEXT,
      category TEXT,
      posted_at TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS medical_histories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      blood_group TEXT,
      allergies TEXT,
      emergency_contact TEXT,
      medical_notes TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      category TEXT,
      due_date TEXT,
      status TEXT DEFAULT 'Pending',
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS ward_payment_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parent_id INTEGER,
      student_id INTEGER,
      title TEXT,
      amount REAL,
      status TEXT DEFAULT 'Pending Approval',
      due_date TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS student_council (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_name TEXT,
      role TEXT,
      proposal_title TEXT,
      votes_count INTEGER DEFAULT 0,
      status TEXT DEFAULT 'Active Proposal',
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS school_gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      image_url TEXT,
      category TEXT,
      event_date TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS privacy_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      show_last_seen INTEGER DEFAULT 1,
      show_profile_pic INTEGER DEFAULT 1,
      allow_direct_messages INTEGER DEFAULT 1,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      user_name TEXT,
      action TEXT,
      target TEXT,
      details TEXT,
      timestamp TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS user_gamification (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      xp INTEGER DEFAULT 0,
      rank TEXT DEFAULT 'Novice Operator',
      streak_days INTEGER DEFAULT 1,
      badges TEXT DEFAULT '',
      reputation INTEGER DEFAULT 100,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS study_sprints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      duration_mins INTEGER,
      xp_earned INTEGER,
      topic TEXT,
      timestamp TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS study_pods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      vibe TEXT,
      owner_id INTEGER,
      member_count INTEGER DEFAULT 1,
      description TEXT,
      org_id INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS vault_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      item_type TEXT,
      title TEXT,
      content TEXT,
      org_id INTEGER
    )`,

    /* ── NEW: Exam Schedule ─────────────────────────────────── */
    `CREATE TABLE IF NOT EXISTS exam_schedule (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT NOT NULL,
      exam_type TEXT DEFAULT 'Unit Test',
      exam_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      room TEXT,
      max_marks INTEGER DEFAULT 100,
      invigilator TEXT,
      notes TEXT,
      org_id INTEGER NOT NULL
    )`,

    /* ── NEW: Homework Assignments ───────────────────────────── */
    `CREATE TABLE IF NOT EXISTS homework_assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      assigned_by TEXT,
      due_date TEXT NOT NULL,
      class_section TEXT DEFAULT 'All',
      priority TEXT DEFAULT 'Normal',
      org_id INTEGER NOT NULL
    )`,

    /* ── NEW: Homework Submissions (student completions) ─────── */
    `CREATE TABLE IF NOT EXISTS homework_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      homework_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      status TEXT DEFAULT 'Pending',
      submitted_at TEXT,
      remarks TEXT,
      org_id INTEGER NOT NULL
    )`,

    /* ── NEW: Fee Structures (schedule of fees per category) ─── */
    `CREATE TABLE IF NOT EXISTS fee_structures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fee_name TEXT NOT NULL,
      category TEXT DEFAULT 'Tuition',
      amount REAL NOT NULL,
      frequency TEXT DEFAULT 'Annual',
      applicable_class TEXT DEFAULT 'All',
      due_month TEXT,
      is_optional INTEGER DEFAULT 0,
      org_id INTEGER NOT NULL
    )`,

    /* ── NEW: Parent Progress Reports ───────────────────────── */
    `CREATE TABLE IF NOT EXISTS parent_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      term TEXT NOT NULL,
      academic_year TEXT DEFAULT '2026-27',
      overall_grade TEXT,
      overall_marks REAL,
      attendance_percent REAL,
      teacher_remarks TEXT,
      principal_remarks TEXT,
      generated_at TEXT NOT NULL,
      is_published INTEGER DEFAULT 0,
      org_id INTEGER NOT NULL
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

  // Schema migrations: Dynamically add org_id if tables already exist without it
  const migrations = [
    "ALTER TABLE users ADD COLUMN org_id INTEGER",
    "ALTER TABLE users ADD COLUMN transport_option TEXT DEFAULT 'Route B Bus'",
    "ALTER TABLE attendance ADD COLUMN org_id INTEGER",
    "ALTER TABLE grades ADD COLUMN org_id INTEGER",
    "ALTER TABLE notices ADD COLUMN org_id INTEGER",
    "ALTER TABLE billing ADD COLUMN org_id INTEGER",
    "ALTER TABLE chat_messages ADD COLUMN org_id INTEGER",
    "ALTER TABLE moderation_alerts ADD COLUMN org_id INTEGER"
  ];
  for (let sql of migrations) {
    try {
      if (dbMode === "postgres") {
        const pgSql = sql.replace("ADD COLUMN", "ADD COLUMN IF NOT EXISTS");
        await pgPool.query(pgSql);
      } else if (dbMode === "sqlite") {
        await new Promise((res) => {
          sqliteDb.run(sql, () => res());
        });
      }
    } catch (e) {
      // Ignore column duplication or syntax errors
    }
  }

  // Update users to have org_id = 1 if they have null org_id (fixes default seeded accounts)
  try {
    if (dbMode === "postgres") {
      await pgPool.query("UPDATE users SET org_id = 1 WHERE org_id IS NULL");
      await pgPool.query("UPDATE users SET transport_option = 'Route B Bus' WHERE transport_option IS NULL");
    } else if (dbMode === "sqlite") {
      await new Promise((res) => {
        sqliteDb.run("UPDATE users SET org_id = 1 WHERE org_id IS NULL", () => res());
      });
      await new Promise((res) => {
        sqliteDb.run("UPDATE users SET transport_option = 'Route B Bus' WHERE transport_option IS NULL", () => res());
      });
    }
  } catch (e) {
    console.warn("Failed migrating user org IDs and transport options:", e.message);
  }
}

async function seedDatabaseIfEmpty() {
  const usersCount = await queryInterface.get("SELECT COUNT(*) as count FROM users");
  if (parseInt(usersCount.count) === 0) {
    console.log("Database empty. Seeding defaults...");

    // Seed organizations
    for (const o of initialSeedData.organizations) {
      await queryInterface.run(
        "INSERT INTO organizations (id, name, slug, plan, status, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        [o.id, o.name, o.slug, o.plan, o.status, o.created_at]
      );
    }

    // Seed users
    for (const u of initialSeedData.users) {
      await queryInterface.run(
        "INSERT INTO users (id, email, username, password, role, name, org_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [u.id, u.email, u.username, u.password, u.role, u.name, u.org_id]
      );
    }

    // Seed student parent mapping
    for (const sp of initialSeedData.students_parents) {
      await queryInterface.run(
        "INSERT INTO students_parents (student_id, parent_id, org_id) VALUES (?, ?, ?)",
        [sp.student_id, sp.parent_id, sp.org_id || 1]
      );
    }

    // Seed attendance logs
    for (const a of initialSeedData.attendance) {
      await queryInterface.run(
        "INSERT INTO attendance (id, student_id, subject, date, status, org_id) VALUES (?, ?, ?, ?, ?, ?)",
        [a.id, a.student_id, a.subject, a.date, a.status, a.org_id]
      );
    }

    // Seed grades logs
    for (const g of initialSeedData.grades) {
      await queryInterface.run(
        "INSERT INTO grades (id, student_id, subject, grade, marks, comments, org_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [g.id, g.student_id, g.subject, g.grade, g.marks, g.comments, g.org_id]
      );
    }

    // Seed notice bulletins
    for (const n of initialSeedData.notices) {
      await queryInterface.run(
        "INSERT INTO notices (id, title, body, priority, target_role, created_at, org_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [n.id, n.title, n.body, n.priority, n.target_role, n.created_at, n.org_id]
      );
    }

    // Seed bills invoices
    for (const b of initialSeedData.billing) {
      await queryInterface.run(
        "INSERT INTO billing (id, student_id, amount, description, status, due_date, org_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [b.id, b.student_id, b.amount, b.description, b.status, b.due_date, b.org_id]
      );
    }

    // Seed chat discussion records
    for (const cm of initialSeedData.chat_messages) {
      await queryInterface.run(
        "INSERT INTO chat_messages (id, sender_name, message, timestamp, org_id) VALUES (?, ?, ?, ?, ?)",
        [cm.id, cm.sender_name, cm.message, cm.timestamp, cm.org_id]
      );
    }

    // Seed moderation checks
    for (const ma of initialSeedData.moderation_alerts) {
      await queryInterface.run(
        "INSERT INTO moderation_alerts (id, username, message, timestamp, org_id) VALUES (?, ?, ?, ?, ?)",
        [ma.id, ma.username, ma.message, ma.timestamp, ma.org_id]
      );
    }

    // Seed student_files
    for (const sf of initialSeedData.student_files) {
      await queryInterface.run(
        "INSERT INTO student_files (id, student_id, filename, filesize, uploaded_at, org_id) VALUES (?, ?, ?, ?, ?, ?)",
        [sf.id, sf.student_id, sf.filename, sf.filesize, sf.uploaded_at, sf.org_id]
      );
    }

    // Seed timetables
    for (const tt of initialSeedData.timetables) {
      await queryInterface.run(
        "INSERT INTO timetables (id, subject, start_time, end_time, room, org_id) VALUES (?, ?, ?, ?, ?, ?)",
        [tt.id, tt.subject, tt.start_time, tt.end_time, tt.room, tt.org_id]
      );
    }

    // Seed transit_telemetry
    for (const tr of initialSeedData.transit_telemetry) {
      await queryInterface.run(
        "INSERT INTO transit_telemetry (id, route, lat, lng, conductor, driver, updated_at, org_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [tr.id, tr.route, tr.lat, tr.lng, tr.conductor, tr.driver, tr.updated_at, tr.org_id]
      );
    }

    // Seed leave_requests
    for (const lr of initialSeedData.leave_requests) {
      await queryInterface.run(
        "INSERT INTO leave_requests (id, student_id, reason, date, status, org_id) VALUES (?, ?, ?, ?, ?, ?)",
        [lr.id, lr.student_id, lr.reason, lr.date, lr.status, lr.org_id]
      );
    }

    // Seed payroll_stubs
    for (const ps of initialSeedData.payroll_stubs) {
      await queryInterface.run(
        "INSERT INTO payroll_stubs (id, user_id, month, amount, status, org_id) VALUES (?, ?, ?, ?, ?, ?)",
        [ps.id, ps.user_id, ps.month, ps.amount, ps.status, ps.org_id]
      );
    }

    // Seed platform_configs
    for (const pc of initialSeedData.platform_configs) {
      await queryInterface.run(
        "INSERT INTO platform_configs (id, config_key, config_value, org_id) VALUES (?, ?, ?, ?)",
        [pc.id, pc.config_key, pc.config_value, pc.org_id]
      );
    }

    if (dbMode === "postgres") {
      const serialTables = ["organizations", "users", "attendance", "grades", "notices", "billing", "chat_messages", "moderation_alerts", "student_files", "timetables", "transit_telemetry", "visitor_passes", "leave_requests", "payroll_stubs", "platform_configs"];
      for (const t of serialTables) {
        try {
          await pgPool.query(`SELECT setval('${t}_id_seq', COALESCE((SELECT MAX(id)+1 FROM ${t}), 1), false)`);
        } catch (e) {
          console.warn(`Failed resetting sequence for table ${t}:`, e.message);
        }
      }
    }

    console.log("Database seeded successfully.");
  }

  // Independent check for new tables to ensure they get seeded in existing databases
  try {
    const fileCount = await queryInterface.get("SELECT COUNT(*) as count FROM student_files");
    if (parseInt(fileCount.count) === 0) {
      for (const sf of initialSeedData.student_files) {
        await queryInterface.run(
          "INSERT INTO student_files (id, student_id, filename, filesize, uploaded_at, org_id) VALUES (?, ?, ?, ?, ?, ?)",
          [sf.id, sf.student_id, sf.filename, sf.filesize, sf.uploaded_at, sf.org_id]
        );
      }
    }
  } catch (e) { console.warn("Failed seeding student_files:", e.message); }

  try {
    const ttCount = await queryInterface.get("SELECT COUNT(*) as count FROM timetables");
    if (parseInt(ttCount.count) === 0) {
      for (const tt of initialSeedData.timetables) {
        await queryInterface.run(
          "INSERT INTO timetables (id, subject, start_time, end_time, room, org_id) VALUES (?, ?, ?, ?, ?, ?)",
          [tt.id, tt.subject, tt.start_time, tt.end_time, tt.room, tt.org_id]
        );
      }
    }
  } catch (e) { console.warn("Failed seeding timetables:", e.message); }

  try {
    const trCount = await queryInterface.get("SELECT COUNT(*) as count FROM transit_telemetry");
    if (parseInt(trCount.count) === 0) {
      for (const tr of initialSeedData.transit_telemetry) {
        await queryInterface.run(
          "INSERT INTO transit_telemetry (id, route, lat, lng, conductor, driver, updated_at, org_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          [tr.id, tr.route, tr.lat, tr.lng, tr.conductor, tr.driver, tr.updated_at, tr.org_id]
        );
      }
    }
  } catch (e) { console.warn("Failed seeding transit_telemetry:", e.message); }

  try {
    const psCount = await queryInterface.get("SELECT COUNT(*) as count FROM payroll_stubs");
    if (parseInt(psCount.count) === 0) {
      for (const ps of initialSeedData.payroll_stubs) {
        await queryInterface.run(
          "INSERT INTO payroll_stubs (id, user_id, month, amount, status, org_id) VALUES (?, ?, ?, ?, ?, ?)",
          [ps.id, ps.user_id, ps.month, ps.amount, ps.status, ps.org_id]
        );
      }
    }
  } catch (e) { console.warn("Failed seeding payroll_stubs:", e.message); }

  try {
    const pcCount = await queryInterface.get("SELECT COUNT(*) as count FROM platform_configs");
    if (parseInt(pcCount.count) === 0) {
      for (const pc of initialSeedData.platform_configs) {
        await queryInterface.run(
          "INSERT INTO platform_configs (id, config_key, config_value, org_id) VALUES (?, ?, ?, ?)",
          [pc.id, pc.config_key, pc.config_value, pc.org_id]
        );
      }
    }
  } catch (e) { console.warn("Failed seeding platform_configs:", e.message); }

  // Independent seeds for enterprise core modules
  try {
    const assCount = await queryInterface.get("SELECT COUNT(*) as count FROM assessments");
    if (parseInt(assCount.count) === 0) {
      for (const item of initialSeedData.assessments) {
        await queryInterface.run("INSERT INTO assessments (id, subject, score, max_score, exam_date, student_id, org_id) VALUES (?, ?, ?, ?, ?, ?, ?)", [item.id, item.subject, item.score, item.max_score, item.exam_date, item.student_id, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const actCount = await queryInterface.get("SELECT COUNT(*) as count FROM activities");
    if (parseInt(actCount.count) === 0) {
      for (const item of initialSeedData.activities) {
        await queryInterface.run("INSERT INTO activities (id, title, category, schedule_time, organizer, org_id) VALUES (?, ?, ?, ?, ?, ?)", [item.id, item.title, item.category, item.schedule_time, item.organizer, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const menCount = await queryInterface.get("SELECT COUNT(*) as count FROM mentorships");
    if (parseInt(menCount.count) === 0) {
      for (const item of initialSeedData.mentorships) {
        await queryInterface.run("INSERT INTO mentorships (id, mentor_name, student_id, topic, status, org_id) VALUES (?, ?, ?, ?, ?, ?)", [item.id, item.mentor_name, item.student_id, item.topic, item.status, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const ptaCount = await queryInterface.get("SELECT COUNT(*) as count FROM pta_meetings");
    if (parseInt(ptaCount.count) === 0) {
      for (const item of initialSeedData.pta_meetings) {
        await queryInterface.run("INSERT INTO pta_meetings (id, title, meeting_date, notes, status, org_id) VALUES (?, ?, ?, ?, ?, ?)", [item.id, item.title, item.meeting_date, item.notes, item.status, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const discCount = await queryInterface.get("SELECT COUNT(*) as count FROM discipline_logs");
    if (parseInt(discCount.count) === 0) {
      for (const item of initialSeedData.discipline_logs) {
        await queryInterface.run("INSERT INTO discipline_logs (id, student_name, incident, action_taken, date, org_id) VALUES (?, ?, ?, ?, ?, ?)", [item.id, item.student_name, item.incident, item.action_taken, item.date, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const mktCount = await queryInterface.get("SELECT COUNT(*) as count FROM marketing_campaigns");
    if (parseInt(mktCount.count) === 0) {
      for (const item of initialSeedData.marketing_campaigns) {
        await queryInterface.run("INSERT INTO marketing_campaigns (id, campaign_name, lead_count, conversion_rate, status, org_id) VALUES (?, ?, ?, ?, ?, ?)", [item.id, item.campaign_name, item.lead_count, item.conversion_rate, item.status, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const certCount = await queryInterface.get("SELECT COUNT(*) as count FROM ecertificates");
    if (parseInt(certCount.count) === 0) {
      for (const item of initialSeedData.ecertificates) {
        await queryInterface.run("INSERT INTO ecertificates (id, recipient_name, certificate_title, issue_date, cert_code, org_id) VALUES (?, ?, ?, ?, ?, ?)", [item.id, item.recipient_name, item.certificate_title, item.issue_date, item.cert_code, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const feedCount = await queryInterface.get("SELECT COUNT(*) as count FROM feed_posts");
    if (parseInt(feedCount.count) === 0) {
      for (const item of initialSeedData.feed_posts) {
        await queryInterface.run("INSERT INTO feed_posts (id, author_name, content, category, posted_at, org_id) VALUES (?, ?, ?, ?, ?, ?)", [item.id, item.author_name, item.content, item.category, item.posted_at, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const medCount = await queryInterface.get("SELECT COUNT(*) as count FROM medical_histories");
    if (parseInt(medCount.count) === 0) {
      for (const item of initialSeedData.medical_histories) {
        await queryInterface.run("INSERT INTO medical_histories (id, student_id, blood_group, allergies, emergency_contact, medical_notes, org_id) VALUES (?, ?, ?, ?, ?, ?, ?)", [item.id, item.student_id, item.blood_group, item.allergies, item.emergency_contact, item.medical_notes, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const remCount = await queryInterface.get("SELECT COUNT(*) as count FROM reminders");
    if (parseInt(remCount.count) === 0) {
      for (const item of initialSeedData.reminders) {
        await queryInterface.run("INSERT INTO reminders (id, title, category, due_date, status, org_id) VALUES (?, ?, ?, ?, ?, ?)", [item.id, item.title, item.category, item.due_date, item.status, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const prCount = await queryInterface.get("SELECT COUNT(*) as count FROM ward_payment_requests");
    if (parseInt(prCount.count) === 0) {
      for (const item of initialSeedData.ward_payment_requests) {
        await queryInterface.run("INSERT INTO ward_payment_requests (id, parent_id, student_id, title, amount, status, due_date, org_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [item.id, item.parent_id, item.student_id, item.title, item.amount, item.status, item.due_date, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const scCount = await queryInterface.get("SELECT COUNT(*) as count FROM student_council");
    if (parseInt(scCount.count) === 0) {
      for (const item of initialSeedData.student_council) {
        await queryInterface.run("INSERT INTO student_council (id, member_name, role, proposal_title, votes_count, status, org_id) VALUES (?, ?, ?, ?, ?, ?, ?)", [item.id, item.member_name, item.role, item.proposal_title, item.votes_count, item.status, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const galCount = await queryInterface.get("SELECT COUNT(*) as count FROM school_gallery");
    if (parseInt(galCount.count) === 0) {
      for (const item of initialSeedData.school_gallery) {
        await queryInterface.run("INSERT INTO school_gallery (id, title, image_url, category, event_date, org_id) VALUES (?, ?, ?, ?, ?, ?)", [item.id, item.title, item.image_url, item.category, item.event_date, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const privCount = await queryInterface.get("SELECT COUNT(*) as count FROM privacy_settings");
    if (parseInt(privCount.count) === 0) {
      for (const item of initialSeedData.privacy_settings) {
        await queryInterface.run("INSERT INTO privacy_settings (id, user_id, show_last_seen, show_profile_pic, allow_direct_messages, org_id) VALUES (?, ?, ?, ?, ?, ?)", [item.id, item.user_id, item.show_last_seen, item.show_profile_pic, item.allow_direct_messages, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const actLogCount = await queryInterface.get("SELECT COUNT(*) as count FROM activity_log");
    if (parseInt(actLogCount.count) === 0) {
      for (const item of initialSeedData.activity_log) {
        await queryInterface.run("INSERT INTO activity_log (id, user_id, user_name, action, target, details, timestamp, org_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [item.id, item.user_id, item.user_name, item.action, item.target, item.details, item.timestamp, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const gamCount = await queryInterface.get("SELECT COUNT(*) as count FROM user_gamification");
    if (parseInt(gamCount.count) === 0) {
      for (const item of initialSeedData.user_gamification) {
        await queryInterface.run("INSERT INTO user_gamification (id, user_id, xp, rank, streak_days, badges, reputation, org_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [item.id, item.user_id, item.xp, item.rank, item.streak_days, item.badges, item.reputation, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const sprCount = await queryInterface.get("SELECT COUNT(*) as count FROM study_sprints");
    if (parseInt(sprCount.count) === 0) {
      for (const item of initialSeedData.study_sprints) {
        await queryInterface.run("INSERT INTO study_sprints (id, user_id, duration_mins, xp_earned, topic, timestamp, org_id) VALUES (?, ?, ?, ?, ?, ?, ?)", [item.id, item.user_id, item.duration_mins, item.xp_earned, item.topic, item.timestamp, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const podCount = await queryInterface.get("SELECT COUNT(*) as count FROM study_pods");
    if (parseInt(podCount.count) === 0) {
      for (const item of initialSeedData.study_pods) {
        await queryInterface.run("INSERT INTO study_pods (id, name, vibe, owner_id, member_count, description, org_id) VALUES (?, ?, ?, ?, ?, ?, ?)", [item.id, item.name, item.vibe, item.owner_id, item.member_count, item.description, item.org_id]);
      }
    }
  } catch (e) {}

  try {
    const vltCount = await queryInterface.get("SELECT COUNT(*) as count FROM vault_items");
    if (parseInt(vltCount.count) === 0) {
      for (const item of initialSeedData.vault_items) {
        await queryInterface.run("INSERT INTO vault_items (id, user_id, item_type, title, content, org_id) VALUES (?, ?, ?, ?, ?, ?)", [item.id, item.user_id, item.item_type, item.title, item.content, item.org_id]);
      }
    }
  } catch (e) {}

  // ── Seed new tables (idempotent) ──────────────────────────────────────────
  try {
    const exCount = await queryInterface.get("SELECT COUNT(*) as count FROM exam_schedule");
    if (parseInt(exCount.count) === 0) {
      for (const item of initialSeedData.exam_schedule) {
        await queryInterface.run(
          "INSERT INTO exam_schedule (id, subject, exam_type, exam_date, start_time, end_time, room, max_marks, invigilator, notes, org_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [item.id, item.subject, item.exam_type, item.exam_date, item.start_time, item.end_time, item.room, item.max_marks, item.invigilator, item.notes, item.org_id]
        );
      }
    }
  } catch (e) { console.warn("Failed seeding exam_schedule:", e.message); }

  try {
    const hwCount = await queryInterface.get("SELECT COUNT(*) as count FROM homework_assignments");
    if (parseInt(hwCount.count) === 0) {
      for (const item of initialSeedData.homework_assignments) {
        await queryInterface.run(
          "INSERT INTO homework_assignments (id, subject, title, description, assigned_by, due_date, class_section, priority, org_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [item.id, item.subject, item.title, item.description, item.assigned_by, item.due_date, item.class_section, item.priority, item.org_id]
        );
      }
    }
  } catch (e) { console.warn("Failed seeding homework_assignments:", e.message); }

  try {
    const hwsCount = await queryInterface.get("SELECT COUNT(*) as count FROM homework_submissions");
    if (parseInt(hwsCount.count) === 0) {
      for (const item of initialSeedData.homework_submissions) {
        await queryInterface.run(
          "INSERT INTO homework_submissions (id, homework_id, student_id, status, submitted_at, remarks, org_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [item.id, item.homework_id, item.student_id, item.status, item.submitted_at, item.remarks, item.org_id]
        );
      }
    }
  } catch (e) { console.warn("Failed seeding homework_submissions:", e.message); }

  try {
    const feeCount = await queryInterface.get("SELECT COUNT(*) as count FROM fee_structures");
    if (parseInt(feeCount.count) === 0) {
      for (const item of initialSeedData.fee_structures) {
        await queryInterface.run(
          "INSERT INTO fee_structures (id, fee_name, category, amount, frequency, applicable_class, due_month, is_optional, org_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [item.id, item.fee_name, item.category, item.amount, item.frequency, item.applicable_class, item.due_month, item.is_optional, item.org_id]
        );
      }
    }
  } catch (e) { console.warn("Failed seeding fee_structures:", e.message); }

  try {
    const prCount = await queryInterface.get("SELECT COUNT(*) as count FROM parent_reports");
    if (parseInt(prCount.count) === 0) {
      for (const item of initialSeedData.parent_reports) {
        await queryInterface.run(
          "INSERT INTO parent_reports (id, student_id, term, academic_year, overall_grade, overall_marks, attendance_percent, teacher_remarks, principal_remarks, generated_at, is_published, org_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [item.id, item.student_id, item.term, item.academic_year, item.overall_grade, item.overall_marks, item.attendance_percent, item.teacher_remarks, item.principal_remarks, item.generated_at, item.is_published, item.org_id]
        );
      }
    }
  } catch (e) { console.warn("Failed seeding parent_reports:", e.message); }

  if (dbMode === "postgres") {
    const newSerialTables = ["student_files", "timetables", "transit_telemetry", "payroll_stubs", "platform_configs", "assessments", "activities", "mentorships", "pta_meetings", "discipline_logs", "marketing_campaigns", "ecertificates", "feed_posts", "medical_histories", "reminders", "ward_payment_requests", "student_council", "school_gallery", "privacy_settings", "activity_log", "user_gamification", "study_sprints", "study_pods", "vault_items", "exam_schedule", "homework_assignments", "homework_submissions", "fee_structures", "parent_reports"];
    for (const t of newSerialTables) {
      try {
        await pgPool.query(`SELECT setval('${t}_id_seq', COALESCE((SELECT MAX(id)+1 FROM ${t}), 1), false)`);
      } catch (e) {
        console.warn(`Failed resetting sequence for table ${t}:`, e.message);
      }
    }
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
  // New feature tables
  if (cleanSql.startsWith("SELECT * FROM exam_schedule")) {
    const orgId = params[0] ? parseInt(params[0]) : null;
    return orgId ? (fallbackStore.exam_schedule || []).filter(e => e.org_id === orgId) : (fallbackStore.exam_schedule || []);
  }
  if (cleanSql.startsWith("SELECT * FROM homework_assignments")) {
    const orgId = params[0] ? parseInt(params[0]) : null;
    return orgId ? (fallbackStore.homework_assignments || []).filter(h => h.org_id === orgId) : (fallbackStore.homework_assignments || []);
  }
  if (cleanSql.startsWith("SELECT * FROM homework_submissions")) {
    return (fallbackStore.homework_submissions || []).filter(s => s.org_id === parseInt(params[0] || 1));
  }
  if (cleanSql.startsWith("SELECT * FROM fee_structures")) {
    const orgId = params[0] ? parseInt(params[0]) : null;
    return orgId ? (fallbackStore.fee_structures || []).filter(f => f.org_id === orgId) : (fallbackStore.fee_structures || []);
  }
  if (cleanSql.startsWith("SELECT * FROM parent_reports")) {
    return (fallbackStore.parent_reports || []).filter(r => r.org_id === parseInt(params[0] || 1));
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
    fallbackStore.students_parents.push({ student_id: params[0], parent_id: params[1], org_id: params[2] || 1 });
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
