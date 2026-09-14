const express = require("express");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");
const db = require("../db");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// Get attendance logs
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
        const allLogs = await db.all("SELECT a.*, u.name as student_name FROM attendance a JOIN users u ON a.student_id = u.id WHERE a.org_id = ?", [orgId]);
        return res.json(allLogs);
      }
    }

    const logs = await db.all("SELECT * FROM attendance WHERE student_id = ? AND org_id = ?", [studentIdToFetch, orgId]);
    res.json(logs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch attendance logs" });
  }
});

// Record attendance
router.post("/", authenticateToken, requireRole(["admin", "teacher"]), async (req, res) => {
  const { student_id, subject, date, status } = req.body;
  if (!student_id || !subject || !date || !status) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const orgId = req.user.org_id;

  try {
    const result = await db.run(
      "INSERT INTO attendance (student_id, subject, date, status, org_id) VALUES (?, ?, ?, ?, ?)",
      [student_id, subject, date, status, orgId]
    );
    res.status(201).json({ id: result.lastID, message: "Attendance recorded successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to record attendance" });
  }
});

// C attendance percentage calculator module integration
router.post("/calculate", authenticateToken, (req, res) => {
  // Sanitize numeric inputs to prevent shell injection
  const present_days = parseInt(req.body.present_days);
  const total_days = parseInt(req.body.total_days);

  if (isNaN(present_days) || isNaN(total_days)) {
    return res.status(400).json({ error: "present_days and total_days must be valid integers" });
  }
  if (present_days < 0 || total_days < 0 || present_days > total_days) {
    return res.status(400).json({ error: "Invalid day values: present_days must be between 0 and total_days" });
  }

  const isWindows = process.platform === "win32";
  const binaryName = isWindows ? "attendance_score.exe" : "attendance_score";
  const binaryPath = path.normalize(path.join(__dirname, "..", "..", "native-c", binaryName));

  // Check if compiled binary exists
  if (!fs.existsSync(binaryPath)) {
    // If binary not compiled, perform calculation in JS fallback
    const percentage = total_days > 0 ? (present_days / total_days) * 100 : 0;
    let status = "Critical";
    if (percentage >= 95.0) status = "Excellent";
    else if (percentage >= 90.0) status = "Good";
    else if (percentage >= 75.0) status = "Needs attention";

    return res.json({
      present_days: parseInt(present_days),
      total_days: parseInt(total_days),
      attendance: percentage.toFixed(1) + "%",
      status: status,
      engine: "JavaScript Fallback (Binary missing)"
    });
  }

  // Spawn native compiled C process (values are sanitized integers)
  exec(`"${binaryPath}" ${present_days} ${total_days}`, (error, stdout, stderr) => {
    if (error) {
      console.error("C Execution error:", error);
      return res.status(500).json({ error: "Failed to run C attendance score module" });
    }

    // Parse stdout output
    // C output template:
    // Orbitus attendance calculator
    // Present days: 87
    // Total days: 92
    // Attendance: 94.6%
    // Status: Good
    const lines = stdout.split("\n");
    let calculatedRate = "";
    let calculatedStatus = "";

    lines.forEach(line => {
      if (line.startsWith("Attendance:")) {
        calculatedRate = line.replace("Attendance:", "").trim();
      }
      if (line.startsWith("Status:")) {
        calculatedStatus = line.replace("Status:", "").trim();
      }
    });

    res.json({
      present_days: parseInt(present_days),
      total_days: parseInt(total_days),
      attendance: calculatedRate,
      status: calculatedStatus,
      engine: "Native C Binary"
    });
  });
});

module.exports = router;
