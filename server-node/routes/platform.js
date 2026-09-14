const express = require("express");
const db = require("../db");
const { authenticateToken } = require("../middleware/auth");
const { broadcast } = require("../sockets/notifications");

const router = express.Router();

// Get locker files
router.get("/locker", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const studentId = req.user.id;
  try {
    const files = await db.all("SELECT * FROM student_files WHERE student_id = ? AND org_id = ?", [studentId, orgId]);
    res.json(files);
  } catch (err) {
    res.status(500).json({ error: "Failed to get files" });
  }
});

// Upload locker file
router.post("/locker", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const studentId = req.user.id;
  const { filename, filesize } = req.body;
  if (!filename) return res.status(400).json({ error: "Filename required" });

  try {
    const time = new Date().toISOString();
    await db.run(
      "INSERT INTO student_files (student_id, filename, filesize, uploaded_at, org_id) VALUES (?, ?, ?, ?, ?)",
      [studentId, filename, filesize || "1.0 MB", time, orgId]
    );
    res.status(201).json({ message: "File uploaded successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to upload file" });
  }
});

// Get timetable
router.get("/timetable", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const classes = await db.all("SELECT * FROM timetables WHERE org_id = ? ORDER BY start_time ASC", [orgId]);
    res.json(classes);
  } catch (err) {
    res.status(500).json({ error: "Failed to get timetable" });
  }
});

// Get transit telemetry
router.get("/transit", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const userId = req.user.id;
  try {
    const user = await db.get("SELECT transport_option FROM users WHERE id = ?", [userId]);
    if (!user || user.transport_option === "Private") {
      return res.json({ private: true, message: "You use private transport. Live bus tracking is disabled." });
    }

    const routeName = user.transport_option || "Route B Bus";
    const log = await db.get("SELECT * FROM transit_telemetry WHERE route LIKE ? AND org_id = ?", [`%${routeName}%`, orgId]);
    res.json(log || null);
  } catch (err) {
    res.status(500).json({ error: "Failed to get transit info" });
  }
});

// Get leave requests
router.get("/leave", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const leaves = await db.all("SELECT lr.*, u.name as student_name FROM leave_requests lr JOIN users u ON lr.student_id = u.id WHERE lr.org_id = ?", [orgId]);
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ error: "Failed to get leave requests" });
  }
});

// Submit leave request
router.post("/leave", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const studentId = req.user.id;
  const { reason, date } = req.body;
  if (!reason || !date) return res.status(400).json({ error: "Reason and date required" });

  try {
    await db.run(
      "INSERT INTO leave_requests (student_id, reason, date, status, org_id) VALUES (?, ?, ?, 'Pending', ?)",
      [studentId, reason, date, orgId]
    );
    res.status(201).json({ message: "Leave request submitted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to submit leave request" });
  }
});

// Approve leave request (Teacher/Admin only)
router.post("/leave/approve", authenticateToken, async (req, res) => {
  if (!["admin", "teacher"].includes(req.user.role)) {
    return res.status(403).json({ error: "Access denied. Admin or teacher role required." });
  }
  const orgId = req.user.org_id;
  const { id, status } = req.body;
  if (!id || !status) return res.status(400).json({ error: "ID and status required" });

  try {
    await db.run(
      "UPDATE leave_requests SET status = ? WHERE id = ? AND org_id = ?",
      [status, id, orgId]
    );
    res.json({ message: "Leave request status updated" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update leave request" });
  }
});

// Get visitor passes
router.get("/visitor", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const parentId = req.user.id;
  try {
    const passes = await db.all("SELECT * FROM visitor_passes WHERE parent_id = ? AND org_id = ?", [parentId, orgId]);
    res.json(passes);
  } catch (err) {
    res.status(500).json({ error: "Failed to get passes" });
  }
});

// Create visitor pass
router.post("/visitor", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const parentId = req.user.id;
  const { name, purpose, date } = req.body;
  if (!name || !purpose || !date) return res.status(400).json({ error: "All fields are required" });

  try {
    await db.run(
      "INSERT INTO visitor_passes (parent_id, visitor_name, purpose, visit_date, status, org_id) VALUES (?, ?, ?, ?, 'Approved', ?)",
      [parentId, name, purpose, date, orgId]
    );
    res.status(201).json({ message: "Visitor pass created successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to create pass" });
  }
});

// Get payroll slips
router.get("/payroll", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const userId = req.user.id;
  try {
    const slips = await db.all("SELECT * FROM payroll_stubs WHERE user_id = ? AND org_id = ?", [userId, orgId]);
    res.json(slips);
  } catch (err) {
    res.status(500).json({ error: "Failed to get payroll stubs" });
  }
});

// Get platform configs
router.get("/config", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const configs = await db.all("SELECT * FROM platform_configs WHERE org_id = ?", [orgId]);
    res.json(configs);
  } catch (err) {
    res.status(500).json({ error: "Failed to get config" });
  }
});

// Update config
router.post("/config", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const { key, value } = req.body;
  if (!key) return res.status(400).json({ error: "Key required" });

  try {
    const existing = await db.get("SELECT id FROM platform_configs WHERE config_key = ? AND org_id = ?", [key, orgId]);
    if (existing) {
      await db.run(
        "UPDATE platform_configs SET config_value = ? WHERE config_key = ? AND org_id = ?",
        [value, key, orgId]
      );
    } else {
      await db.run(
        "INSERT INTO platform_configs (config_key, config_value, org_id) VALUES (?, ?, ?)",
        [key, value, orgId]
      );
    }
    res.json({ message: "Config updated successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update config" });
  }
});

// Corporate HRMS: Get all teaching & administrative staff and their payroll history
router.get("/hrms/staff", authenticateToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Admin role required." });
  }
  const orgId = req.user.org_id;
  try {
    const staff = await db.all(
      `SELECT u.id, u.name, u.email, u.role, 
              (SELECT amount FROM payroll_stubs WHERE user_id = u.id AND org_id = ? ORDER BY id DESC LIMIT 1) as last_salary,
              (SELECT status FROM payroll_stubs WHERE user_id = u.id AND org_id = ? ORDER BY id DESC LIMIT 1) as payroll_status,
              (SELECT month FROM payroll_stubs WHERE user_id = u.id AND org_id = ? ORDER BY id DESC LIMIT 1) as last_month
       FROM users u 
       WHERE u.org_id = ? AND u.role IN ('teacher', 'admin')`,
      [orgId, orgId, orgId, orgId]
    );
    res.json(staff);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch HRMS staff directory" });
  }
});

// Corporate HRMS: Process and dispatch salary stubs
router.post("/hrms/payout", authenticateToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Admin role required." });
  }
  const orgId = req.user.org_id;
  const { user_id, amount, month } = req.body;
  if (!user_id || !amount || !month) {
    return res.status(400).json({ error: "User ID, amount, and payout month are required" });
  }

  try {
    await db.run(
      "INSERT INTO payroll_stubs (user_id, month, amount, status, org_id) VALUES (?, ?, ?, 'Paid', ?)",
      [user_id, month, amount, orgId]
    );
    res.status(201).json({ message: "Salary stub generated and paid successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to issue payroll payout stub" });
  }
});

// Enterprise Modules Endpoints
router.get("/assessments", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM assessments WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch assessments" });
  }
});

router.get("/activities", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM activities WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch activities" });
  }
});

router.get("/mentors", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM mentorships WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch mentorships" });
  }
});

router.get("/pta", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM pta_meetings WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch PTA meetings" });
  }
});

router.get("/discipline", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM discipline_logs WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch discipline records" });
  }
});

router.get("/marketing", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM marketing_campaigns WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch marketing leads" });
  }
});

router.get("/certificates", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM ecertificates WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch e-certificates" });
  }
});

router.get("/feed", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM feed_posts WHERE org_id = ? ORDER BY id DESC", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch community feed" });
  }
});

// Calendly Booking Integration Handler
router.post("/integrations/calendly", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const { event_type, invitee_name, event_date, notes } = req.body;

  try {
    await db.run(
      "INSERT INTO pta_meetings (title, meeting_date, notes, status, org_id) VALUES (?, ?, ?, 'Calendly Booked', ?)",
      [`Calendly: ${event_type || 'Parent Consultation'} (${invitee_name || req.user.name})`, event_date || new Date().toISOString().split('T')[0], notes || 'Booked via Calendly Integration', orgId]
    );
    res.status(201).json({ message: "Calendly appointment synced successfully", status: "Synced" });
    broadcast(orgId, { type: 'notification', event: 'notification:new', data: { message: `📅 New Calendly appointment booked: ${event_type || 'Consultation'}` }, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Failed to record Calendly appointment" });
  }
});

// iCal / Google Calendar Export
router.get("/calendar/export", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const timetable = await db.all("SELECT * FROM timetables WHERE org_id = ?", [orgId]);
    let icsContent = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Orbitus SaaS Suite//NONSGML v1.0//EN\r\n";
    
    for (const tt of timetable) {
      icsContent += `BEGIN:VEVENT\r\nSUMMARY:${tt.subject}\r\nDESCRIPTION:Class room ${tt.room}\r\nLOCATION:${tt.room}\r\nEND:VEVENT\r\n`;
    }
    icsContent += "END:VCALENDAR\r\n";

    res.setHeader("Content-Type", "text/calendar");
    res.setHeader("Content-Disposition", 'attachment; filename="orbitus_schedule.ics"');
    res.send(icsContent);
  } catch (err) {
    res.status(500).json({ error: "Failed to generate iCal export" });
  }
});

// Medical Histories API
router.get("/medical", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM medical_histories WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch medical histories" });
  }
});

// Reminders API
router.get("/reminders", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM reminders WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch reminders" });
  }
});

// Ward Payment Requests API
router.get("/payment-requests", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM ward_payment_requests WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch payment requests" });
  }
});

router.post("/payment-requests", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const { title, amount, due_date } = req.body;
  try {
    await db.run(
      "INSERT INTO ward_payment_requests (parent_id, student_id, title, amount, status, due_date, org_id) VALUES (?, ?, ?, ?, 'Approved by Parent', ?, ?)",
      [req.user.id, req.user.id, title, amount, due_date || new Date().toISOString().split('T')[0], orgId]
    );
    res.status(201).json({ message: "Payment willingness signed successfully" });
    broadcast(orgId, { type: 'notification', event: 'notification:new', data: { message: `💳 Payment willingness signed: ${title} (₹${amount})` }, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Failed to submit payment request" });
  }
});

// Student Council API
router.get("/student-council", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM student_council WHERE org_id = ? ORDER BY votes_count DESC", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch student council proposals" });
  }
});

router.post("/student-council/vote", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const { proposal_id } = req.body;
  try {
    await db.run("UPDATE student_council SET votes_count = votes_count + 1 WHERE id = ? AND org_id = ?", [proposal_id, orgId]);
    res.json({ message: "Vote cast successfully" });
    broadcast(orgId, { type: 'notification', event: 'notification:new', data: { message: `🏛️ New vote cast on Student Council proposal #${proposal_id}` }, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: "Failed to vote" });
  }
});

// School Gallery API
router.get("/gallery", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM school_gallery WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch school gallery" });
  }
});

// Privacy Settings API
router.get("/privacy", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    let settings = await db.get("SELECT * FROM privacy_settings WHERE user_id = ? AND org_id = ?", [req.user.id, orgId]);
    if (!settings) {
      settings = { show_last_seen: 1, show_profile_pic: 1, allow_direct_messages: 1 };
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch privacy settings" });
  }
});

module.exports = router;
