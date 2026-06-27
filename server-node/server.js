const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const WEB_DIR = path.join(__dirname, "..", "web");

const campusData = {
  student: {
    name: "Aarav Mehta",
    attendance: 94.6,
    gradePulse: "B+",
    risk: "Low",
    pendingActions: 2
  },
  notices: [
    {
      title: "Physics lab consent",
      body: "Parent approval needed before 4:00 PM for tomorrow's practical.",
      priority: "Action"
    },
    {
      title: "Transport route update",
      body: "Route B will leave seven minutes earlier from Monday.",
      priority: "Info"
    }
  ],
  innovation: {
    feature: "Campus Pulse Autopilot",
    estimatedFollowupReduction: "47.2%",
    weeklyHoursSaved: 8.4,
    reason: "Predicts risks, drafts parent updates, and measures interventions."
  }
};

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json"
};

function sendJson(response, payload) {
  response.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload, null, 2));
}

function serveStatic(request, response) {
  const safePath = request.url === "/" ? "/index.html" : decodeURIComponent(request.url);
  const filePath = path.normalize(path.join(WEB_DIR, safePath));

  if (!filePath.startsWith(WEB_DIR)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream"
    });
    response.end(content);
  });
}

const server = http.createServer((request, response) => {
  if (request.url === "/api/dashboard") {
    sendJson(response, campusData);
    return;
  }

  if (request.url === "/api/health") {
    sendJson(response, { ok: true, service: "Campus Aura Node API" });
    return;
  }

  serveStatic(request, response);
});

server.listen(PORT, () => {
  console.log(`Campus Aura running at http://localhost:${PORT}`);
});
