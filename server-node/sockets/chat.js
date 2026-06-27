const WebSocket = require("ws");
const db = require("../db");

const chatConnections = new Set();
const BANNED_KEYWORDS = ["cheat", "leak", "hack", "abuse"];

function handleChatConnection(ws) {
  chatConnections.add(ws);
  let currentUser = "Anonymous";

  ws.on("message", async (message) => {
    try {
      const payload = JSON.parse(message);

      if (payload.type === "join") {
        currentUser = payload.userId || "Anonymous";
        ws.send(JSON.stringify({
          type: "status",
          message: `Connected to Student Council discussion. Welcome, ${currentUser}!`
        }));
        return;
      }

      if (payload.type === "message") {
        const bodyText = payload.body || "";
        
        // Safety moderator checker
        const containsBanned = BANNED_KEYWORDS.some(word => 
          bodyText.toLowerCase().includes(word)
        );

        if (containsBanned) {
          // Log safety violation in database
          await db.run("INSERT INTO moderation_alerts (username, message, timestamp) VALUES (?, ?, ?)",
            [currentUser, bodyText, new Date().toISOString()]
          );

          ws.send(JSON.stringify({
            type: "policy_violation",
            error: `Moderator Block: Message contains safety violation words. Banned list: ${BANNED_KEYWORDS.join(", ")}`
          }));
          return;
        }

        // Save valid message
        await db.run("INSERT INTO chat_messages (sender_name, message, timestamp) VALUES (?, ?, ?)",
          [currentUser, bodyText, new Date().toISOString()]
        );

        // Broadcast message to everyone
        const broadcastPayload = JSON.stringify({
          type: "message",
          senderId: currentUser,
          body: bodyText
        });

        chatConnections.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(broadcastPayload);
          }
        });
      }
    } catch (err) {
      console.error("Chat parsing error:", err);
    }
  });

  ws.on("close", () => {
    chatConnections.delete(ws);
  });
}

module.exports = {
  handleChatConnection
};
