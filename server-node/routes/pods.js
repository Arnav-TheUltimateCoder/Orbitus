const express = require("express");
const router = express.Router();
const db = require("../db");
const { authenticateToken } = require("../middleware/auth");
const { broadcast } = require("../sockets/notifications");

// GET /api/pods/list — Retrieve active study pods
router.get("/list", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT * FROM study_pods WHERE org_id = ?", [orgId]);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch study pods" });
  }
});

// POST /api/pods/create — Create a new study pod
router.post("/create", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const userId = req.user.id;
  const { name, vibe, description } = req.body;
  try {
    await db.run(
      "INSERT INTO study_pods (name, vibe, owner_id, member_count, description, org_id) VALUES (?, ?, ?, 1, ?, ?)",
      [name, vibe || "Deep Work", userId, description || "Interactive study group.", orgId]
    );

    broadcast(orgId, {
      type: "notification",
      event: "notification:new",
      data: { message: `👥 New Study Pod created: "${name}" [Vibe: ${vibe || 'Deep Work'}]` },
      timestamp: new Date().toISOString()
    });

    res.status(201).json({ message: "Study pod created successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to create study pod" });
  }
});

// POST /api/pods/join — Join an existing study pod
router.post("/join", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const { pod_id } = req.body;
  try {
    await db.run("UPDATE study_pods SET member_count = member_count + 1 WHERE id = ? AND org_id = ?", [pod_id, orgId]);
    
    broadcast(orgId, {
      type: "notification",
      event: "notification:new",
      data: { message: `👥 Student joined Study Pod #${pod_id}` },
      timestamp: new Date().toISOString()
    });

    res.json({ message: "Joined study pod successfully!" });
  } catch (err) {
    res.status(500).json({ error: "Failed to join study pod" });
  }
});

module.exports = router;
