const WebSocket = require("ws");

const emergencyConnections = new Set();

function handleEmergencyConnection(ws) {
  emergencyConnections.add(ws);

  ws.on("message", (message) => {
    try {
      const payload = JSON.parse(message);
      
      if (payload.action === "join") {
        ws.orgId = parseInt(payload.orgId) || 1;
        return;
      }

      if (payload.action === "trigger") {
        const orgId = parseInt(payload.orgId) || ws.orgId || 1;
        const alert = {
          alertId: Math.floor(Math.random() * 90000) + 10000,
          scope: payload.scope || "Campus Main",
          status: payload.status || "CRITICAL EMERGENCY ALERT",
          orgId
        };

        // Broadcast to all active emergency sockets of the same school org
        const alertStr = JSON.stringify(alert);
        emergencyConnections.forEach(client => {
          if (client.orgId === orgId && client.readyState === WebSocket.OPEN) {
            client.send(alertStr);
          }
        });
      }
    } catch (err) {
      console.error("Emergency message parsing error:", err);
    }
  });

  ws.on("close", () => {
    emergencyConnections.delete(ws);
  });
}

module.exports = {
  handleEmergencyConnection
};
