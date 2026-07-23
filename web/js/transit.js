// Transit page WebSocket controller

let transitWS;

document.addEventListener("DOMContentLoaded", () => {
  connectTransitWS();
});

function connectTransitWS() {
  const host = window.location.host;
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${protocol}//${host}/v1/streaming/transit/live`;

  const dot = document.getElementById("transitStatusDot");
  const text = document.getElementById("transitStatusText");

  dot.className = "status-dot";
  text.textContent = "Connecting to GPS tracker...";

  transitWS = new WebSocket(wsUrl);

  transitWS.onopen = () => {
    dot.className = "status-dot connected";
    text.textContent = "Live GPS stream active";

    const user = JSON.parse(localStorage.getItem("orbitus_user") || "{}");
    transitWS.send(JSON.stringify({
      type: "join",
      orgId: user.org_id || 1,
      userId: user.id || 1
    }));
  };

  transitWS.onmessage = (event) => {
    try {
      const update = JSON.parse(event.data);
      if (update.private) {
        document.getElementById("gpsCoords").textContent = update.message;
        document.getElementById("busSpeed").textContent = "N/A";
        return;
      }
      
      // Update coordinates text
      document.getElementById("gpsCoords").textContent = `Latitude: ${update.latitude.toFixed(5)}, Longitude: ${update.longitude.toFixed(5)}`;
      document.getElementById("busSpeed").textContent = Math.round(update.speedKmph);

      // Move marker along SVG path
      const path = document.getElementById("roadPath");
      if (!path) return;

      const pathLength = path.getTotalLength();
      
      // Calculate offset based on latitude coordinate change
      const step = (update.latitude - 28.6139) / 0.0005;
      const offset = (step * 85) % pathLength;
      const point = path.getPointAtLength(offset);

      const marker = document.getElementById("busMarker");
      const pulse = document.getElementById("busPulse");

      if (marker && pulse) {
        marker.style.left = `${point.x}px`;
        marker.style.top = `${point.y}px`;
        pulse.style.left = `${point.x}px`;
        pulse.style.top = `${point.y}px`;
      }
    } catch (e) {
      console.error("Failed parsing transit payload", e);
    }
  };

  transitWS.onclose = () => {
    dot.className = "status-dot disconnected";
    text.textContent = "Disconnected from GPS service. Retrying in 5 seconds...";
    setTimeout(connectTransitWS, 5000);
  };

  transitWS.onerror = (err) => {
    console.error("Transit WS error", err);
  };
}
