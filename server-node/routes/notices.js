const express = require("express");
const db = require("../db");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// Get notices
router.get("/", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const notices = await db.all("SELECT * FROM notices WHERE org_id = ?", [orgId]);
    const userRole = req.user.role;
    
    // Filters notices by targeted audience roles
    const filtered = notices.filter(n => {
      if (n.target_role === "all") return true;
      if (userRole === "admin" || userRole === "teacher") return true;
      return n.target_role === userRole;
    });

    res.json(filtered);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch notices" });
  }
});

// Draft new notice
router.post("/", authenticateToken, requireRole(["admin", "teacher"]), async (req, res) => {
  const { title, body, priority, target_role } = req.body;
  if (!title || !body) return res.status(400).json({ error: "Title and body required" });

  const orgId = req.user.org_id;

  try {
    const time = new Date().toISOString();
    const result = await db.run(
      "INSERT INTO notices (title, body, priority, target_role, created_at, org_id) VALUES (?, ?, ?, ?, ?, ?)",
      [title, body, priority || "Info", target_role || "all", time, orgId]
    );
    res.status(201).json({ id: result.lastID, message: "Notice posted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to post notice" });
  }
});

module.exports = router;
