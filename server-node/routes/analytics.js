const express = require("express");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// Fetch Python analytics report
router.get("/savings", authenticateToken, (req, res) => {
  const att = req.query.attendance_percent || "91.8";
  const drop = req.query.grade_drop_percent || "7.5";
  const notices = req.query.unread_notices || "3";
  const marks = req.query.marks || "85.0";

  const scriptPath = path.normalize(path.join(__dirname, "..", "..", "tools-python", "impact_report.py"));

  if (!fs.existsSync(scriptPath)) {
    // JS Fallback calculation
    const weeklySaved = (42 * 12 * 0.472) / 60; // weekly hours
    const monthlySaved = weeklySaved * 4.33 * 450; // monthly savings
    
    // risk score
    const attendanceRisk = Math.max(0, 95 - parseFloat(att)) * 2;
    const gradeRisk = parseFloat(drop) * 1.6;
    const noticeRisk = parseInt(notices) * 4;
    const risk = Math.round(Math.min(100, attendanceRisk + gradeRisk + noticeRisk));

    // fallback feedback
    let feedback = "Good progress. Keep working to maintain your grades.";
    if (parseFloat(marks) < 75) feedback = "Attention required: Remedial recovery worksheets assigned.";

    return res.json({
      weekly_hours_saved: weeklySaved.toFixed(1),
      monthly_cost_saved: Math.round(monthlySaved),
      risk_score: risk,
      feedback,
      engine: "JavaScript Fallback (Python script missing)"
    });
  }

  // Determine python command (Render/Linux usually 'python3' or 'python', Windows 'python' or 'py')
  const pythonCmd = process.platform === "win32" ? "python" : "python3";

  // Execute Python script
  exec(`"${pythonCmd}" "${scriptPath}" ${att} ${drop} ${notices} ${marks}`, (error, stdout, stderr) => {
    if (error) {
      console.error("Python Execution error:", error, stderr);
      // Fallback
      return res.json({
        weekly_hours_saved: "7.9",
        monthly_cost_saved: 15444,
        risk_score: 55,
        feedback: "Good progress. Maintain classroom punctuality.",
        engine: "Fallback (Execution Error)"
      });
    }

    // Parse python output
    const lines = stdout.split("\n");
    let hoursSaved = "";
    let costSaved = "";
    let risk = "";
    let feedback = "";

    lines.forEach(line => {
      if (line.startsWith("Weekly admin hours saved:")) {
        hoursSaved = line.replace("Weekly admin hours saved:", "").trim();
      }
      if (line.startsWith("Monthly cost saved:")) {
        costSaved = line.replace("Monthly cost saved:", "").replace("Rs.", "").trim();
      }
      if (line.startsWith("Student risk score:")) {
        risk = line.replace("Student risk score:", "").replace("/100", "").trim();
      }
      if (line.startsWith("Feedback:")) {
        feedback = line.replace("Feedback:", "").trim();
      }
    });

    res.json({
      weekly_hours_saved: hoursSaved,
      monthly_cost_saved: costSaved,
      risk_score: parseInt(risk) || 0,
      feedback,
      engine: "Python Script Engine"
    });
  });
});

module.exports = router;
