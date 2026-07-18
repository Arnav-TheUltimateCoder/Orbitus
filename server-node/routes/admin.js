const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// Get users list (scoped by org_id)
router.get("/users", authenticateToken, requireRole(["admin"]), async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const users = await db.all("SELECT id, email, username, role, name FROM users WHERE org_id = ?", [orgId]);
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch accounts list" });
  }
});

// Register user (scoped by org_id)
router.post("/users", authenticateToken, requireRole(["admin"]), async (req, res) => {
  const { email, username, password, role, name, parent_email } = req.body;
  if (!email || !username || !password || !role || !name) {
    return res.status(400).json({ error: "All profile fields required" });
  }

  const orgId = req.user.org_id;

  try {
    const hashed = bcrypt.hashSync(password, 8);
    const result = await db.run(
      "INSERT INTO users (email, username, password, role, name, org_id) VALUES (?, ?, ?, ?, ?, ?)",
      [email, username, hashed, role, name, orgId]
    );

    const newUserId = result.lastID;

    // Link parent relationship if user is a student (scoped by org_id)
    if (role === "student" && parent_email) {
      const parent = await db.get("SELECT id FROM users WHERE email = ? AND role = 'parent' AND org_id = ?", [parent_email, orgId]);
      if (parent) {
        await db.run("INSERT INTO students_parents (student_id, parent_id) VALUES (?, ?)", [newUserId, parent.id]);
      }
    }

    res.status(201).json({ id: newUserId, message: "User account created successfully" });
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Email or username already exists in registry" });
  }
});

// Delete user (scoped by org_id)
router.delete("/users/:id", authenticateToken, requireRole(["admin"]), async (req, res) => {
  const targetId = parseInt(req.params.id);
  if (targetId === req.user.id) {
    return res.status(400).json({ error: "You cannot delete your own account" });
  }

  const orgId = req.user.org_id;

  try {
    const user = await db.get("SELECT org_id FROM users WHERE id = ?", [targetId]);
    if (!user || user.org_id !== orgId) {
      return res.status(403).json({ error: "Unauthorized access to this resource" });
    }

    await db.run("DELETE FROM users WHERE id = ?", [targetId]);
    res.json({ message: "User account successfully deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete user" });
  }
});

// === SUPER-ADMIN SAAS OPERATIONS ===

// List all organizations and their billing details
router.get("/super/organizations", authenticateToken, async (req, res) => {
  // Safe guard: only user with management@school.test or a flag can access this
  if (req.user.email !== "management@school.test") {
    return res.status(403).json({ error: "Access denied. Platform Operator privileges required." });
  }

  try {
    const orgs = await db.all("SELECT * FROM organizations ORDER BY id DESC");
    
    // Enrich with count of active users
    for (let org of orgs) {
      const userCount = await db.get("SELECT COUNT(*) as count FROM users WHERE org_id = ?", [org.id]);
      org.userCount = userCount ? userCount.count : 0;
      
      const billing = await db.all("SELECT * FROM tenant_billing WHERE org_id = ?", [org.id]);
      org.billing = billing;
    }
    
    res.json({ organizations: orgs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load platform organizations." });
  }
});

// Toggle school suspension status
router.post("/super/organizations/status", authenticateToken, async (req, res) => {
  if (req.user.email !== "management@school.test") {
    return res.status(403).json({ error: "Access denied." });
  }

  const { orgId, status } = req.body;
  if (!orgId || !status) return res.status(400).json({ error: "Organization ID and status are required." });

  try {
    await db.run("UPDATE organizations SET status = ? WHERE id = ?", [status, orgId]);
    res.json({ success: true, message: `Organization workspace status updated to ${status}.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to modify organization state." });
  }
});

// Upgrade pricing tier
router.post("/super/organizations/plan", authenticateToken, async (req, res) => {
  if (req.user.email !== "management@school.test") {
    return res.status(403).json({ error: "Access denied." });
  }

  const { orgId, plan } = req.body;
  if (!orgId || !plan) return res.status(400).json({ error: "Organization ID and plan tier are required." });

  try {
    await db.run("UPDATE organizations SET plan = ? WHERE id = ?", [plan, orgId]);
    
    // Add billing transaction
    const price = plan === "Growth" ? 49.0 : (plan === "Enterprise" ? 199.0 : 0.0);
    const nextDue = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    await db.run(
      "INSERT INTO tenant_billing (org_id, amount, status, due_date) VALUES (?, ?, 'Paid', ?)",
      [orgId, price, nextDue]
    );

    res.json({ success: true, message: `Organization plan upgraded to ${plan}. Invoice dispatched.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to upgrade organization plan." });
  }
});

module.exports = router;
