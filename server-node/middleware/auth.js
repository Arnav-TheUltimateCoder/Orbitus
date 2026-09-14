const jwt = require("jsonwebtoken");

if (!process.env.JWT_SECRET) {
  console.warn("⚠️  WARNING: JWT_SECRET environment variable is not set. Using insecure fallback. Set JWT_SECRET in production.");
}

const JWT_SECRET = process.env.JWT_SECRET || "orbitus-saas-secret-key-12345";

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ error: "Access token required" });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Invalid or expired token" });

    // Validate if organization is suspended
    if (user.org_id) {
      const db = require("../db");
      db.get("SELECT status FROM organizations WHERE id = ?", [user.org_id])
        .then(org => {
          if (org && org.status === "Suspended") {
            return res.status(403).json({ error: "Workspace Suspended. Contact school administration or billing." });
          }
          req.user = user;
          next();
        })
        .catch(() => {
          req.user = user;
          next();
        });
    } else {
      req.user = user;
      next();
    }
  });
}

function requireRole(roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Access forbidden: insufficient permissions" });
    }
    next();
  };
}

module.exports = {
  authenticateToken,
  requireRole,
  JWT_SECRET
};
