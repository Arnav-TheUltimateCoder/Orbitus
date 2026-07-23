const WebSocket = require("ws");
const db = require("../db");

const transitConnections = new Set();

function handleTransitConnection(ws) {
  transitConnections.add(ws);

  let interval;

  ws.on("message", async (message) => {
    try {
      const payload = JSON.parse(message);

      if (payload.type === "join") {
        ws.orgId = parseInt(payload.orgId) || 1;
        const userId = parseInt(payload.userId) || 1;

        let lat = 18.5204;
        let lng = 73.8567;
        let route = "Route B Bus";

        try {
          const userObj = await db.get("SELECT transport_option FROM users WHERE id = ?", [userId]);
          if (!userObj || userObj.transport_option === "Private") {
            ws.send(JSON.stringify({
              private: true,
              message: "You use private transport. Live tracking is disabled."
            }));
            return;
          }

          route = userObj.transport_option;
          const telemetry = await db.get("SELECT * FROM transit_telemetry WHERE route LIKE ? AND org_id = ?", [`%${route}%`, ws.orgId]);
          if (telemetry) {
            lat = telemetry.lat;
            lng = telemetry.lng;
          }
        } catch (err) {
          console.error("Failed to fetch transit coordinates:", err);
        }

        // Periodically broadcast updates
        interval = setInterval(() => {
          if (ws.readyState !== WebSocket.OPEN) {
            clearInterval(interval);
            return;
          }

          // Move the bus slightly
          lat += 0.0001 + Math.random() * 0.0001;
          lng += 0.0001 - Math.random() * 0.00005;
          const speedKmph = 30 + Math.random() * 15;

          ws.send(JSON.stringify({
            busNumber: route,
            latitude: lat,
            longitude: lng,
            speedKmph: speedKmph
          }));
        }, 1500);
      }
    } catch (err) {
      console.error("Transit message error:", err);
    }
  });

  ws.on("close", () => {
    if (interval) clearInterval(interval);
    transitConnections.delete(ws);
  });
}

module.exports = {
  handleTransitConnection
};
