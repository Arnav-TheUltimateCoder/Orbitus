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

    return res.json({
      weekly_hours_saved: weeklySaved.toFixed(1),
      monthly_cost_saved: Math.round(monthlySaved),
      risk_score: risk,
      engine: "JavaScript Fallback (Python script missing)"
    });
  }

  // Determine python command (Render/Linux usually 'python3' or 'python', Windows 'python' or 'py')
  const pythonCmd = process.platform === "win32" ? "python" : "python3";

  // Execute Python script
  exec(`"${pythonCmd}" "${scriptPath}" ${att} ${drop} ${notices}`, (error, stdout, stderr) => {
    if (error) {
      console.error("Python Execution error:", error, stderr);
      // Fallback
      return res.json({
        weekly_hours_saved: "7.9",
        monthly_cost_saved: 15444,
        risk_score: 55,
        engine: "Fallback (Execution Error)"
      });
    }

    // Parse python output
    // Template output:
    // Campus Pulse Autopilot impact report
    // Weekly admin hours saved: 8.4
    // Monthly cost saved: Rs. 16,369
    // Student risk score: 30/100
    const lines = stdout.split("\n");
    let hoursSaved = "";
    let costSaved = "";
    let risk = "";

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
    });

    res.json({
      weekly_hours_saved: hoursSaved,
      monthly_cost_saved: costSaved,
      risk_score: parseInt(risk) || 0,
      engine: "Python Script Engine"
    });
  });
});

module.exports = router;
