const WebSocket = require("ws");
const url = require("url");
const { handleChatConnection } = require("./chat");
const { handleTransitConnection } = require("./transit");
const { handleEmergencyConnection } = require("./emergency");
const { handleNotificationConnection } = require("./notifications");

function bindSocketHub(server) {
  const wss = new WebSocket.Server({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const pathname = url.parse(request.url).pathname;

    wss.handleUpgrade(request, socket, head, (ws) => {
      ws.pathname = pathname;
      wss.emit("connection", ws, request);
    });
  });

  wss.on("connection", (ws, req) => {
    const pathname = ws.pathname;

    if (pathname === "/v1/streaming/transit/live") {
      handleTransitConnection(ws);
    } else if (pathname === "/v1/streaming/safety/emergency") {
      handleEmergencyConnection(ws);
    } else if (pathname === "/v1/streaming/chat/p2p") {
      handleChatConnection(ws);
    } else if (pathname === "/v1/streaming/notifications") {
      handleNotificationConnection(ws);
    } else {
      ws.close(4004, "Invalid Path");
    }
  });

  console.log("WebSocket Gateway Hub mapped and active.");
}

module.exports = {
  bindSocketHub
};
