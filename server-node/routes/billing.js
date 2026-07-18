const express = require("express");
const db = require("../db");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

// Get invoices
router.get("/", authenticateToken, async (req, res) => {
  const userRole = req.user.role;
  const userId = req.user.id;
  const orgId = req.user.org_id;

  try {
    if (userRole === "admin") {
      const allBills = await db.all("SELECT b.*, u.name as student_name FROM billing b JOIN users u ON b.student_id = u.id WHERE b.org_id = ?", [orgId]);
      return res.json(allBills);
    }

    let studentIdToFetch = userId;
    if (userRole === "parent") {
      const link = await db.get("SELECT student_id FROM students_parents WHERE parent_id = ?", [userId]);
      if (!link) return res.json([]);
      studentIdToFetch = link.student_id;
    }

    const bills = await db.all("SELECT * FROM billing WHERE student_id = ? AND org_id = ?", [studentIdToFetch, orgId]);
    res.json(bills);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch invoices" });
  }
});

// Create Invoice
router.post("/", authenticateToken, requireRole(["admin"]), async (req, res) => {
  const { student_id, amount, description, due_date } = req.body;
  if (!student_id || !amount || !description || !due_date) {
    return res.status(400).json({ error: "All billing fields required" });
  }

  const orgId = req.user.org_id;

  try {
    const result = await db.run(
      "INSERT INTO billing (student_id, amount, description, status, due_date, org_id) VALUES (?, ?, ?, 'Unpaid', ?, ?)",
      [student_id, amount, description, due_date, orgId]
    );
    res.status(201).json({ id: result.lastID, message: "Invoice created successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create invoice" });
  }
});

// Pay Invoice
router.post("/pay", authenticateToken, async (req, res) => {
  const { id } = req.body;
  if (!id) return res.status(400).json({ error: "Invoice ID required" });

  const orgId = req.user.org_id;

  try {
    const bill = await db.get("SELECT * FROM billing WHERE id = ? AND org_id = ?", [id, orgId]);
    if (!bill) return res.status(404).json({ error: "Invoice not found" });

    // Validate ownership
    if (req.user.role !== "admin") {
      let authorizedStudentId = req.user.id;
      if (req.user.role === "parent") {
        const link = await db.get("SELECT student_id FROM students_parents WHERE parent_id = ?", [req.user.id]);
        authorizedStudentId = link ? link.student_id : null;
      }

      if (bill.student_id !== authorizedStudentId) {
        return res.status(403).json({ error: "Access forbidden: you cannot pay this invoice" });
      }
    }

    await db.run("UPDATE billing SET status = 'Paid' WHERE id = ? AND org_id = ?", [id, orgId]);
    res.json({ message: "Payment processed successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to process payment" });
  }
});

module.exports = router;
