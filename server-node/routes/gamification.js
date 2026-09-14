const express = require("express");
const router = express.Router();
const db = require("../db");
const { authenticateToken } = require("../middleware/auth");
const { broadcast } = require("../sockets/notifications");

// GET /api/gamification/profile — Retrieve user XP, rank, streak, and badges
router.get("/profile", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const userId = req.user.id;
  try {
    let profile = await db.get("SELECT * FROM user_gamification WHERE user_id = ? AND org_id = ?", [userId, orgId]);
    if (!profile) {
      profile = {
        user_id: userId,
        xp: 450,
        rank: "Novice Operator",
        streak_days: 7,
        badges: "Early Adopter,Focus Master",
        reputation: 98,
        org_id: orgId
      };
    }
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch gamification profile" });
  }
});

// POST /api/gamification/log-sprint — Record a study sprint (+50 XP, update streak)
router.post("/log-sprint", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  const userId = req.user.id;
  const { duration_mins, topic } = req.body;
  const xpEarned = Math.max(25, (duration_mins || 25) * 2);
  const timestamp = new Date().toISOString();

  try {
    await db.run(
      "INSERT INTO study_sprints (user_id, duration_mins, xp_earned, topic, timestamp, org_id) VALUES (?, ?, ?, ?, ?, ?)",
      [userId, duration_mins || 25, xpEarned, topic || "Deep Focus Sprint", timestamp, orgId]
    );

    let profile = await db.get("SELECT * FROM user_gamification WHERE user_id = ? AND org_id = ?", [userId, orgId]);
    let newXp = (profile ? profile.xp : 450) + xpEarned;
    let newStreak = (profile ? profile.streak_days : 7) + 1;
    let newRank = newXp >= 1000 ? "Singularity Operator" : newXp >= 600 ? "Apex Operator" : "Novice Operator";

    if (profile) {
      await db.run("UPDATE user_gamification SET xp = ?, rank = ?, streak_days = ? WHERE user_id = ? AND org_id = ?", [newXp, newRank, newStreak, userId, orgId]);
    } else {
      await db.run("INSERT INTO user_gamification (user_id, xp, rank, streak_days, badges, reputation, org_id) VALUES (?, ?, ?, ?, 'Early Adopter', 100, ?)", [userId, newXp, newRank, newStreak, orgId]);
    }

    // Broadcast live event via WebSocket
    broadcast(orgId, {
      type: "notification",
      event: "notification:new",
      data: { message: `⚡ ${req.user.name || 'Student'} completed a ${duration_mins || 25}m Focus Sprint! (+${xpEarned} XP)` },
      timestamp
    });

    res.json({ message: "Sprint logged successfully!", xp_earned: xpEarned, new_xp: newXp, new_rank: newRank, streak_days: newStreak });
  } catch (err) {
    console.error("Error logging sprint:", err);
    res.status(500).json({ error: "Failed to log sprint", details: err.message });
  }
});

// GET /api/gamification/leaderboard — Top operators by XP
router.get("/leaderboard", authenticateToken, async (req, res) => {
  const orgId = req.user.org_id;
  try {
    const list = await db.all("SELECT u.name, g.xp, g.rank, g.streak_days FROM user_gamification g JOIN users u ON g.user_id = u.id WHERE g.org_id = ? ORDER BY g.xp DESC LIMIT 10", [orgId]);
    if (!list.length) {
      return res.json([
        { name: "Aarav Mehta", xp: 850, rank: "Apex Operator", streak_days: 14 },
        { name: "Ananya Sharma", xp: 620, rank: "Apex Operator", streak_days: 9 },
        { name: "Rohan Varma", xp: 450, rank: "Novice Operator", streak_days: 7 }
      ]);
    }
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
});

module.exports = router;
