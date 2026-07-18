const express = require("express");
const db = require("../db");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// Get grades
router.get("/", authenticateToken, async (req, res) => {
  const targetStudentId = req.query.student_id;
  const userRole = req.user.role;
  const userId = req.user.id;
  const orgId = req.user.org_id;

  try {
    let studentIdToFetch = userId;

    if (userRole === "parent") {
      const link = await db.get("SELECT student_id FROM students_parents WHERE parent_id = ?", [userId]);
      if (!link) return res.json([]);
      studentIdToFetch = link.student_id;
    } else if (userRole === "admin" || userRole === "teacher") {
      if (targetStudentId) {
        studentIdToFetch = parseInt(targetStudentId);
      } else {
        const allGrades = await db.all("SELECT g.*, u.name as student_name FROM grades g JOIN users u ON g.student_id = u.id WHERE g.org_id = ?", [orgId]);
        return res.json(allGrades);
      }
    }

    const grades = await db.all("SELECT * FROM grades WHERE student_id = ? AND org_id = ?", [studentIdToFetch, orgId]);
    res.json(grades);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch grades" });
  }
});

// Record grades
router.post("/", authenticateToken, requireRole(["admin", "teacher"]), async (req, res) => {
  const { student_id, subject, grade, marks, comments } = req.body;
  if (!student_id || !subject || !grade || marks === undefined) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const orgId = req.user.org_id;

  try {
    const result = await db.run(
      "INSERT INTO grades (student_id, subject, grade, marks, comments, org_id) VALUES (?, ?, ?, ?, ?, ?)",
      [student_id, subject, grade, marks, comments || "", orgId]
    );
    res.status(201).json({ id: result.lastID, message: "Grade saved successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to record grade" });
  }
});

module.exports = router;
