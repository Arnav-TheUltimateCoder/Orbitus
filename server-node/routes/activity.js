const express = require("express");
const router = express.Router();
const db = require("../db");
const { authenticateToken } = require("../middleware/auth");
const { broadcast } = require("../sockets/notifications");

// GET /api/activity/feed — Last 50 activity log entries for the org
router.get("/feed", authenticateToken, async (req, res) => {
  try {
    const orgId = req.user.org_id;
    const feed = await db.all(
      "SELECT * FROM activity_log WHERE org_id = ? ORDER BY id DESC LIMIT 50",
      [orgId]
    );
    res.json(feed);
  } catch (error) {
    console.error("Error fetching activity feed:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/activity/log — Record a new activity entry (internal use)
router.post("/log", authenticateToken, async (req, res) => {
  try {
    const { action, target, details } = req.body;
    const orgId = req.user.org_id;
    const userId = req.user.id;
    const userName = req.user.name || req.user.username;
    const timestamp = new Date().toISOString();

    const result = await db.run(
      "INSERT INTO activity_log (user_id, user_name, action, target, details, timestamp, org_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [userId, userName, action, target, details, timestamp, orgId]
    );

    const newActivity = {
      id: result.lastID,
      user_id: userId,
      user_name: userName,
      action,
      target,
      details,
      timestamp,
      org_id: orgId
    };

    // Broadcast via notification WebSocket
    broadcast(orgId, {
      type: "notification",
      event: "activity:new",
      data: newActivity,
      timestamp
    });

    res.status(201).json(newActivity);
  } catch (error) {
    console.error("Error logging activity:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
