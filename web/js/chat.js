let chatWS;
let activeChannel = "Student Council";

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

    // Send Join Payload with orgId isolation!
    const user = JSON.parse(localStorage.getItem("orbitus_user") || "{}");
    chatWS.send(JSON.stringify({
      type: "join",
      userId: user.name || "Student Member",
      orgId: user.org_id || 1
    }));
  };

  chatWS.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      const chatFeed = document.getElementById("chatMessages");
      const user = JSON.parse(localStorage.getItem("orbitus_user") || "{}");
      const currentUserName = user.name || "";

      // Message only belongs to Student Council channel
      if (activeChannel !== "Student Council") return;

      if (payload.type === "message") {
        const wrapper = document.createElement("div");
        const isSentByMe = payload.senderId === currentUserName;
        wrapper.className = `bubble-wrapper ${isSentByMe ? "sent" : "received"}`;
        
        const senderHeader = isSentByMe ? "" : `<div class="bubble-sender">${payload.senderId}</div>`;
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const checkmarks = isSentByMe ? '<span style="color:#53bdeb; margin-left:4px;">✓✓</span>' : '';

        wrapper.innerHTML = `
          <div class="chat-bubble">
            ${senderHeader}
            <div>${payload.body}</div>
            <div class="bubble-meta">
              <span>${time}</span>
              ${checkmarks}
            </div>
          </div>
        `;
        chatFeed.appendChild(wrapper);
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

  if (activeChannel !== "Student Council") {
    // Local mock messages for other channels
    const chatFeed = document.getElementById("chatMessages");
    const wrapper = document.createElement("div");
    wrapper.className = "bubble-wrapper sent";
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    wrapper.innerHTML = `
      <div class="chat-bubble">
        <div>${body}</div>
        <div class="bubble-meta">
          <span>${time}</span>
          <span style="color:#53bdeb; margin-left:4px;">✓✓</span>
        </div>
      </div>
    `;
    chatFeed.appendChild(wrapper);
    chatFeed.scrollTop = chatFeed.scrollHeight;
    input.value = "";

    // Simulate quick typing status and automatic reply
    setTimeout(() => {
      document.getElementById("activeChatStatus").textContent = "typing...";
    }, 1000);

    setTimeout(() => {
      document.getElementById("activeChatStatus").textContent = "online";
      const replyWrapper = document.createElement("div");
      replyWrapper.className = "bubble-wrapper received";
      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      replyWrapper.innerHTML = `
        <div class="chat-bubble">
          <div class="bubble-sender">${activeChannel}</div>
          <div>Received your message. I am currently out of office, will verify soon.</div>
          <div class="bubble-meta">
            <span>${replyTime}</span>
          </div>
        </div>
      `;
      chatFeed.appendChild(replyWrapper);
      chatFeed.scrollTop = chatFeed.scrollHeight;
    }, 2500);
    return;
  }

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

window.switchChannel = function(name, initials) {
  activeChannel = name;
  document.getElementById("activeChatName").textContent = name;
  document.getElementById("activeChatAvatar").textContent = initials;
  document.getElementById("activeChatStatus").textContent = "online";
  
  // Highlight active card
  const cards = document.querySelectorAll(".contact-card");
  cards.forEach(c => {
    const contactName = c.querySelector(".contact-name").textContent;
    if (contactName.includes(name)) {
      c.classList.add("active");
    } else {
      c.classList.remove("active");
    }
  });

  // Load chat defaults
  const chatFeed = document.getElementById("chatMessages");
  chatFeed.innerHTML = "";

  if (name === "Student Council") {
    chatFeed.innerHTML = '<div class="chat-msg system">Connected to School Council gateway. Messages are filtered for safety.</div>';
    // Reconnect socket join to sync messages
    if (chatWS && chatWS.readyState === WebSocket.OPEN) {
      const user = JSON.parse(localStorage.getItem("orbitus_user") || "{}");
      chatWS.send(JSON.stringify({
        type: "join",
        userId: user.name || "Student Member",
        orgId: user.org_id || 1
      }));
    }
  } else {
    chatFeed.innerHTML = `<div class="chat-msg system">Initiated conversation thread with ${name}</div>`;
  }
};
