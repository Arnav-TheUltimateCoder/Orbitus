/**
 * Orbitus SaaS — School Management Routes
 * Covers: Exam Schedule, Homework Assignments, Fee Structures, Parent Reports
 */
const express = require("express");
const db = require("../db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

/* ============================================================
   EXAM SCHEDULE
   ============================================================ */

// GET /api/school/exams — list all exams for the org
router.get("/exams", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const exams = await db.all(
      "SELECT * FROM exam_schedule WHERE org_id = ? ORDER BY exam_date ASC",
      [orgId]
    );
    res.json(exams);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch exam schedule" });
  }
});

// POST /api/school/exams — create exam (admin/teacher only)
router.post("/exams", authenticateToken, async (req, res) => {
  if (!["admin", "teacher"].includes(req.user.role)) {
    return res.status(403).json({ error: "Access denied. Admin or teacher required." });
  }
  const orgId = req.user.org_id;
  const { subject, exam_type, exam_date, start_time, end_time, room, max_marks, invigilator, notes } = req.body;

  if (!subject || !exam_date || !start_time || !end_time) {
    return res.status(400).json({ error: "subject, exam_date, start_time, and end_time are required" });
  }

  try {
    const result = await db.run(
      `INSERT INTO exam_schedule (subject, exam_type, exam_date, start_time, end_time, room, max_marks, invigilator, notes, org_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [subject, exam_type || "Unit Test", exam_date, start_time, end_time,
       room || null, max_marks || 100, invigilator || null, notes || null, orgId]
    );
    res.status(201).json({ message: "Exam scheduled successfully", id: result.lastID });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create exam" });
  }
});

// DELETE /api/school/exams/:id — remove exam (admin only)
router.delete("/exams/:id", authenticateToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  const orgId = req.user.org_id;
  try {
    await db.run("DELETE FROM exam_schedule WHERE id = ? AND org_id = ?", [req.params.id, orgId]);
    res.json({ message: "Exam removed" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete exam" });
  }
});

/* ============================================================
   HOMEWORK ASSIGNMENTS
   ============================================================ */

// GET /api/school/homework — list homework for the org (role-scoped)
router.get("/homework", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const assignments = await db.all(
      "SELECT * FROM homework_assignments WHERE org_id = ? ORDER BY due_date ASC",
      [orgId]
    );

    // For students: also fetch their submission statuses
    if (req.user.role === "student") {
      const submissions = await db.all(
        "SELECT * FROM homework_submissions WHERE student_id = ? AND org_id = ?",
        [req.user.id, orgId]
      );
      const submissionMap = {};
      submissions.forEach(s => { submissionMap[s.homework_id] = s; });

      const enriched = assignments.map(hw => ({
        ...hw,
        submission: submissionMap[hw.id] || null,
        is_submitted: !!submissionMap[hw.id]
      }));
      return res.json(enriched);
    }

    res.json(assignments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch homework" });
  }
});

// POST /api/school/homework — assign homework (admin/teacher)
router.post("/homework", authenticateToken, async (req, res) => {
  if (!["admin", "teacher"].includes(req.user.role)) {
    return res.status(403).json({ error: "Access denied. Admin or teacher required." });
  }
  const orgId = req.user.org_id;
  const { subject, title, description, due_date, class_section, priority } = req.body;

  if (!subject || !title || !due_date) {
    return res.status(400).json({ error: "subject, title, and due_date are required" });
  }

  try {
    const result = await db.run(
      `INSERT INTO homework_assignments (subject, title, description, assigned_by, due_date, class_section, priority, org_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [subject, title, description || null, req.user.name,
       due_date, class_section || "All", priority || "Normal", orgId]
    );
    res.status(201).json({ message: "Homework assigned successfully", id: result.lastID });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to assign homework" });
  }
});

// POST /api/school/homework/:id/submit — student marks as submitted
router.post("/homework/:id/submit", authenticateToken, async (req, res) => {
  if (req.user.role !== "student") {
    return res.status(403).json({ error: "Only students can submit homework" });
  }
  const orgId = req.user.org_id;
  const homeworkId = parseInt(req.params.id);
  const { remarks } = req.body;

  try {
    // Check if already submitted
    const existing = await db.get(
      "SELECT id FROM homework_submissions WHERE homework_id = ? AND student_id = ? AND org_id = ?",
      [homeworkId, req.user.id, orgId]
    );

    if (existing) {
      // Update existing submission
      await db.run(
        "UPDATE homework_submissions SET status = 'Submitted', submitted_at = ?, remarks = ? WHERE id = ?",
        [new Date().toISOString(), remarks || null, existing.id]
      );
      return res.json({ message: "Submission updated" });
    }

    await db.run(
      `INSERT INTO homework_submissions (homework_id, student_id, status, submitted_at, remarks, org_id)
       VALUES (?, ?, 'Submitted', ?, ?, ?)`,
      [homeworkId, req.user.id, new Date().toISOString(), remarks || null, orgId]
    );
    res.status(201).json({ message: "Homework marked as submitted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to submit homework" });
  }
});

// DELETE /api/school/homework/:id — remove assignment (admin only)
router.delete("/homework/:id", authenticateToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  const orgId = req.user.org_id;
  try {
    await db.run("DELETE FROM homework_assignments WHERE id = ? AND org_id = ?", [req.params.id, orgId]);
    await db.run("DELETE FROM homework_submissions WHERE homework_id = ? AND org_id = ?", [req.params.id, orgId]);
    res.json({ message: "Assignment and submissions removed" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete homework" });
  }
});

/* ============================================================
   FEE STRUCTURES
   ============================================================ */

// GET /api/school/fee-structure — list fee schedule
router.get("/fee-structure", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const fees = await db.all(
      "SELECT * FROM fee_structures WHERE org_id = ? ORDER BY category ASC, amount DESC",
      [orgId]
    );
    res.json(fees);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch fee structure" });
  }
});

// POST /api/school/fee-structure — add fee line item (admin only)
router.post("/fee-structure", authenticateToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  const orgId = req.user.org_id;
  const { fee_name, category, amount, frequency, applicable_class, due_month, is_optional } = req.body;

  if (!fee_name || amount === undefined) {
    return res.status(400).json({ error: "fee_name and amount are required" });
  }

  try {
    const result = await db.run(
      `INSERT INTO fee_structures (fee_name, category, amount, frequency, applicable_class, due_month, is_optional, org_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [fee_name, category || "Tuition", parseFloat(amount), frequency || "Annual",
       applicable_class || "All", due_month || null, is_optional ? 1 : 0, orgId]
    );
    res.status(201).json({ message: "Fee structure entry added", id: result.lastID });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add fee structure entry" });
  }
});

// DELETE /api/school/fee-structure/:id — remove fee entry (admin only)
router.delete("/fee-structure/:id", authenticateToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  const orgId = req.user.org_id;
  try {
    await db.run("DELETE FROM fee_structures WHERE id = ? AND org_id = ?", [req.params.id, orgId]);
    res.json({ message: "Fee entry removed" });
  } catch (err) {
    res.status(500).json({ error: "Failed to remove fee entry" });
  }
});

/* ============================================================
   PARENT PROGRESS REPORTS
   ============================================================ */

// GET /api/school/reports — get reports (role-scoped)
router.get("/reports", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    let reports;
    if (req.user.role === "student") {
      reports = await db.all(
        "SELECT * FROM parent_reports WHERE student_id = ? AND org_id = ? AND is_published = 1 ORDER BY generated_at DESC",
        [req.user.id, orgId]
      );
    } else if (req.user.role === "parent") {
      // Find linked students via students_parents
      const links = await db.all(
        "SELECT student_id FROM students_parents WHERE parent_id = ? AND org_id = ?",
        [req.user.id, orgId]
      );
      const studentIds = links.map(l => l.student_id);
      if (studentIds.length === 0) return res.json([]);
      // Fetch published reports for all linked students
      const placeholders = studentIds.map(() => "?").join(",");
      reports = await db.all(
        `SELECT pr.*, u.name as student_name FROM parent_reports pr
         JOIN users u ON pr.student_id = u.id
         WHERE pr.student_id IN (${placeholders}) AND pr.org_id = ? AND pr.is_published = 1
         ORDER BY pr.generated_at DESC`,
        [...studentIds, orgId]
      );
    } else {
      // admin/teacher: all reports
      reports = await db.all(
        `SELECT pr.*, u.name as student_name FROM parent_reports pr
         JOIN users u ON pr.student_id = u.id
         WHERE pr.org_id = ? ORDER BY pr.generated_at DESC`,
        [orgId]
      );
    }
    res.json(reports);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

// POST /api/school/reports — generate/save a report (admin/teacher only)
router.post("/reports", authenticateToken, async (req, res) => {
  if (!["admin", "teacher"].includes(req.user.role)) {
    return res.status(403).json({ error: "Access denied. Admin or teacher required." });
  }
  const orgId = req.user.org_id;
  const {
    student_id, term, academic_year, overall_grade, overall_marks,
    attendance_percent, teacher_remarks, principal_remarks, is_published
  } = req.body;

  if (!student_id || !term) {
    return res.status(400).json({ error: "student_id and term are required" });
  }

  try {
    const result = await db.run(
      `INSERT INTO parent_reports
       (student_id, term, academic_year, overall_grade, overall_marks, attendance_percent,
        teacher_remarks, principal_remarks, generated_at, is_published, org_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        parseInt(student_id), term, academic_year || "2026-27",
        overall_grade || null, overall_marks ? parseFloat(overall_marks) : null,
        attendance_percent ? parseFloat(attendance_percent) : null,
        teacher_remarks || null, principal_remarks || null,
        new Date().toISOString(), is_published ? 1 : 0, orgId
      ]
    );
    res.status(201).json({ message: "Report generated successfully", id: result.lastID });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate report" });
  }
});

// PATCH /api/school/reports/:id/publish — toggle publish status (admin only)
router.patch("/reports/:id/publish", authenticateToken, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  const orgId = req.user.org_id;
  const { is_published } = req.body;
  try {
    await db.run(
      "UPDATE parent_reports SET is_published = ? WHERE id = ? AND org_id = ?",
      [is_published ? 1 : 0, req.params.id, orgId]
    );
    res.json({ message: `Report ${is_published ? "published" : "unpublished"}` });
  } catch (err) {
    res.status(500).json({ error: "Failed to update report visibility" });
  }
});

module.exports = router;
