const express = require("express");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// Fetch Python analytics report
router.get("/savings", authenticateToken, (req, res) => {
  // Sanitize numeric inputs to prevent shell injection
  const att = String(parseFloat(req.query.attendance_percent) || 91.8);
  const drop = String(parseFloat(req.query.grade_drop_percent) || 7.5);
  const notices = String(parseInt(req.query.unread_notices) || 3);
  const marks = String(parseFloat(req.query.marks) || 85.0);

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

// Unified Orbitus AI Copilot Router
router.post("/ai-copilot", authenticateToken, (req, res) => {
  const { type, prompt, context } = req.body;
  if (!type) return res.status(400).json({ error: "Copilot query type is required." });

  let responseText = "";

  try {
    if (type === "tutor") {
      const topic = prompt || "general studies";
      responseText = `### 🎓 Orbitus AI Tutor: Mastering ${topic}
Here is a simplified breakdown of **${topic}**:

1. **Core Definition**: This concept is fundamental to the curriculum. It deals with understanding the rate of change and relationships between variables.
2. **Real-world Analogy**: Think of it like a speedometer on a vehicle: it shows exactly how fast you are moving at any single split-second.
3. **Key Mathematical/Scientific Rules**:
   - Always verify baseline constants.
   - Maintain structural order when solving complex formulations.

#### 📝 Practice Challenge:
*Q: Write a short paragraph explaining how you would apply this concept to optimize school transit routes.*`;
    } 
    
    else if (type === "prioritize") {
      responseText = `### 📅 AI Study Scheduler & Task Priorities
Based on your upcoming syllabus deadlines, Orbitus AI recommends the following schedule:

1. **🔥 High Priority (Due within 48h)**:
   * Finish the outstanding homework sheet. Suggested study window: Tonight 7:00 PM - 8:30 PM (90 mins).
2. **⏰ Medium Priority (Due within 7 days)**:
   * Read lab manual notes. Suggested window: Thursday 5:30 PM (60 mins).
3. **🌱 Low Priority (Schedules & ongoing review)**:
   * Review weekly vocabulary chapters. Suggested window: Saturday morning.`;
    } 
    
    else if (type === "ward-report") {
      responseText = `### 📊 Orbitus AI Child Academic Performance Report
**Ward Focus: Aarav Mehta**

* **Academic standing**: Aarav is performing excellently in Computer Science (98%) and Math (95%). Special attention is recommended for History (80%) to strengthen timeline mappings.
* **Attendance Analysis**: Current status is 87.5% (7 present out of 8 slots). This satisfies the threshold, but attendance should be maintained above 90% for term exams.
* **Billing Overview**: Greenfield ledger indicates a pending tuition invoice of ₹1,500.

**Draft Email to Class Teacher:**
> *Subject: Aarav Mehta - Performance Review Check-in*
> *Dear Prof. Sharma,*
> *I hope you are well. I am writing regarding Aarav's history progress. Could you please recommend additional study reference sheets for answer framing?*`;
    } 
    
    else if (type === "consent-review") {
      responseText = `### 🔍 AI Legal & Safety Consent Summary
* **Permission Summary**: The school requests permission for the pupil to participate in physical laboratory experiments involving electrical circuits.
* **🚨 Risk Alert**: Handling capacitors and voltage sources. The document confirms a supervisor ratio of 1:15.
* **💡 Recommendation**: Safe to sign. Ensure the pupil wears closed shoes as required by the science lab policy.`;
    } 
    
    else if (type === "lesson-plan") {
      const topic = prompt || "Algebra basics";
      responseText = `### 📝 AI Lesson & DPP Worksheet Generator
**Subject Topic: ${topic}**

#### Part 1: Interactive Syllabus Lecture (40 mins)
* **0-10m**: Quick recall of prerequisite equations.
* **10-30m**: Direct instruction with step-by-step whiteboard demonstrations.
* **30-40m**: Peer group checks.

#### Part 2: DPP Question Sheet
1. Solve for $x$: $3x + 12 = 45$ (Difficulty: Basic)
2. Explain the error in: $5(y - 2) = 5y - 2$ (Difficulty: Medium)
3. Calculate the roots of the quadratic intersection: $x^2 - 5x + 6 = 0$ (Difficulty: Hard)`;
    } 
    
    else if (type === "risk-intervention") {
      const student = prompt || "Aarav Mehta";
      responseText = `### 🚨 AI Student Performance Risk Analysis
**Student Profile: ${student}**

* **Performance Status**: Academic remarks indicate a drop in Geography test marks.
* **Actionable Advice**: Recommend assigning Math recovery worksheets to build coordinate graphing logic.

**Proposed Parental Intervention Message:**
> *"Dear Parent, we noticed a minor drop in student's recent test reviews. We have assigned a dedicated homework assistant sheet to help. Please encourage them to solve the practice questions tonight."*`;
    } 
    
    else if (type === "payout-forecast") {
      responseText = `### 💳 AI Platform Revenue & Payout Forecast
* **Current Month SaaS Earnings**: ₹248,000 (Active subscriptions).
* **Next Month Projection**: ₹295,000 (Based on Greenfield Public School and Alpine Academics growth tiers).
* **SaaS Strategy Tip**: Promote Growth plan to Alpine Academics. Offering a bulk parent passkey license pack can increase conversion by 14%.`;
    } 
    
    else if (type === "safety-mediation") {
      const msg = prompt || "moderated chat text";
      responseText = `### 🛡️ AI Chat Moderation & Safety Mediation
* **Flagged Text**: *"${msg}"*
* **Violation Category**: Classroom integrity rules (Discussion about cheating/sharing test papers).
* **Mediation Recommendation**: Alert teacher. Draft a private message to the student explaining standard online testing etiquette and honor codes.`;
    }

    res.json({
      success: true,
      type,
      response: responseText
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI Copilot failed to process the request." });
  }
});

module.exports = router;
