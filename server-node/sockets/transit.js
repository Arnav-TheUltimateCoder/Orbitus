const WebSocket = require("ws");

const transitConnections = new Set();

function handleTransitConnection(ws) {
  transitConnections.add(ws);

  let latitude = 28.6139;
  let longitude = 77.2090;

  const interval = setInterval(() => {
    if (ws.readyState !== WebSocket.OPEN) {
      clearInterval(interval);
      return;
    }

    // Increment coordinates simulated movement
    latitude += 0.0001 + Math.random() * 0.0001;
    longitude += 0.0001 - Math.random() * 0.00005;
    const speedKmph = 30 + Math.random() * 15;

    ws.send(JSON.stringify({
      busNumber: "12",
      latitude,
      longitude,
      speedKmph
    }));
  }, 1500);

  ws.on("close", () => {
    clearInterval(interval);
    transitConnections.delete(ws);
  });
}

module.exports = {
  handleTransitConnection
};
