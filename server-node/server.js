require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const { bindSocketHub } = require("./sockets/hub");

// Import route routers
const authRouter = require("./routes/auth");
const attendanceRouter = require("./routes/attendance");
const gradesRouter = require("./routes/grades");
const noticesRouter = require("./routes/notices");
const billingRouter = require("./routes/billing");
const adminRouter = require("./routes/admin");
const analyticsRouter = require("./routes/analytics");
const platformRouter = require("./routes/platform");
const healthRouter = require("./routes/health");
const activityRouter = require("./routes/activity");
const gamificationRouter = require("./routes/gamification");
const podsRouter = require("./routes/pods");
const schoolRouter = require("./routes/school");

const PORT = process.env.PORT || 3000;
const WEB_DIR = path.join(__dirname, "..", "web");

const app = express();
app.use(cors());
app.use(express.json());

// Clean URL page rewrites (e.g. /dashboard -> /dashboard.html)
app.use((req, res, next) => {
  if (req.path !== "/" && req.path.indexOf(".") === -1) {
    const htmlFile = path.join(WEB_DIR, req.path + ".html");
    if (fs.existsSync(htmlFile)) {
      return res.sendFile(htmlFile);
    }
  }
  next();
});

// Serve static frontend assets
app.use(express.static(WEB_DIR));

// Mount routes
app.use("/api/auth", authRouter);
app.use("/api/attendance", attendanceRouter);
app.use("/api/grades", gradesRouter);
app.use("/api/notices", noticesRouter);
app.use("/api/billing", billingRouter);
app.use("/api/admin", adminRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/platform", platformRouter);
app.use("/api/health", healthRouter);
app.use("/api/activity", activityRouter);
app.use("/api/gamification", gamificationRouter);
app.use("/api/pods", podsRouter);
app.use("/api/school", schoolRouter);

// Single-page router fallback
app.get("*", (req, res) => {
  res.sendFile(path.join(WEB_DIR, "login.html"));
});

// Create Server
const server = http.createServer(app);

// Bind WebSocket hub to HTTP server (on the same port)
bindSocketHub(server);

// Start server
server.listen(PORT, () => {
  console.log(`Orbitus SaaS Gatekeeper running on HTTP port ${PORT}`);
});

// Handle graceful shutdowns in production (Render)
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Closing HTTP server...");
  server.close(() => {
    console.log("HTTP server closed.");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT received. Closing HTTP server...");
  server.close(() => {
    console.log("HTTP server closed.");
    process.exit(0);
  });
});
