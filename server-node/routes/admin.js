const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// Get users list
router.get("/users", authenticateToken, requireRole(["admin"]), async (req, res) => {
  try {
    const users = await db.all("SELECT id, email, username, role, name FROM users");
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch accounts list" });
  }
});

// Register user
router.post("/users", authenticateToken, requireRole(["admin"]), async (req, res) => {
  const { email, username, password, role, name, parent_email } = req.body;
  if (!email || !username || !password || !role || !name) {
    return res.status(400).json({ error: "All profile fields required" });
  }

  try {
    const hashed = bcrypt.hashSync(password, 8);
    const result = await db.run(
      "INSERT INTO users (email, username, password, role, name) VALUES (?, ?, ?, ?, ?)",
      [email, username, hashed, role, name]
    );

    const newUserId = result.lastID;

    // Link parent relationship if user is a student
    if (role === "student" && parent_email) {
      const parent = await db.get("SELECT id FROM users WHERE email = ? AND role = 'parent'", [parent_email]);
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

// Delete user
router.delete("/users/:id", authenticateToken, requireRole(["admin"]), async (req, res) => {
  const targetId = parseInt(req.params.id);
  if (targetId === req.user.id) {
    return res.status(400).json({ error: "You cannot delete your own account" });
  }

  try {
    await db.run("DELETE FROM users WHERE id = ?", [targetId]);
    res.json({ message: "User account successfully deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete user" });
  }
});

module.exports = router;
