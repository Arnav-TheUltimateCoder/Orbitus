// Chat and Safety controller

let chatWS;

document.addEventListener("DOMContentLoaded", () => {
  connectChatWS();
  setupEmergencyStatusWatcher();
});

function connectChatWS() {
  const host = window.location.host;
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${protocol}//${host}/v1/streaming/chat/p2p`;

  const dot = document.getElementById("chatStatusDot");
  const text = document.getElementById("chatStatusText");

  dot.className = "status-dot";
  text.textContent = "Connecting to chat room...";

  chatWS = new WebSocket(wsUrl);

  chatWS.onopen = () => {
    dot.className = "status-dot connected";
    text.textContent = "Secure channel open";

    // Send Join Payload
    const user = JSON.parse(localStorage.getItem("orbitus_user"));
    chatWS.send(JSON.stringify({
      type: "join",
      userId: user ? user.name : "Student Member"
    }));
  };

  chatWS.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      const chatFeed = document.getElementById("chatMessages");
      const user = JSON.parse(localStorage.getItem("orbitus_user"));
      const currentUserName = user ? user.name : "";

      if (payload.type === "message") {
        const msgDiv = document.createElement("div");
        const isSentByMe = payload.senderId === currentUserName;
        msgDiv.className = `chat-msg ${isSentByMe ? "sent" : "received"}`;
        msgDiv.innerHTML = `<strong>${payload.senderId}:</strong> ${payload.body}`;
        chatFeed.appendChild(msgDiv);
        chatFeed.scrollTop = chatFeed.scrollHeight;
      } else if (payload.type === "policy_violation") {
        const msgDiv = document.createElement("div");
        msgDiv.className = "chat-msg policy-warning";
        msgDiv.textContent = `❌ Safety Filter: ${payload.error}`;
        chatFeed.appendChild(msgDiv);
        chatFeed.scrollTop = chatFeed.scrollHeight;
      } else if (payload.type === "status") {
        const msgDiv = document.createElement("div");
        msgDiv.className = "chat-msg system";
        msgDiv.textContent = payload.message;
        chatFeed.appendChild(msgDiv);
        chatFeed.scrollTop = chatFeed.scrollHeight;
      }
    } catch (e) {
      console.error(e);
    }
  };

  chatWS.onclose = () => {
    dot.className = "status-dot disconnected";
    text.textContent = "Disconnected. Reconnecting...";
    setTimeout(connectChatWS, 5000);
  };
}

function setupEmergencyStatusWatcher() {
  const dot = document.getElementById("emergencyStatusDot");
  const text = document.getElementById("emergencyStatusText");

  // Check state of emergencyWS from common.js periodically
  setInterval(() => {
    if (typeof emergencyWS !== "undefined" && emergencyWS && emergencyWS.readyState === WebSocket.OPEN) {
      dot.className = "status-dot connected";
      text.textContent = "Connected to Safety Hub";
    } else {
      dot.className = "status-dot disconnected";
      text.textContent = "Disconnected";
    }
  }, 1000);
}

// Trigger Panic Broadcast
window.sendPanic = function() {
  if (typeof emergencyWS !== "undefined" && emergencyWS && emergencyWS.readyState === WebSocket.OPEN) {
    emergencyWS.send(JSON.stringify({
      action: "trigger",
      scope: "Greenfield Central Campus",
      status: "SECURITY PANIC ALERT - IMMEDIATELY REPORT TO ASSEMBLY POINTS"
    }));
  } else {
    alert("Safety Alert connection is not active! Reconnecting...");
  }
};

window.sendChatMessage = function() {
  const input = document.getElementById("chatInput");
  const body = input.value.trim();
  if (!body) return;

  if (chatWS && chatWS.readyState === WebSocket.OPEN) {
    chatWS.send(JSON.stringify({
      type: "message",
      body: body
    }));
    input.value = "";
  } else {
    alert("Chat room connection is not active! Reconnecting...");
  }
};
