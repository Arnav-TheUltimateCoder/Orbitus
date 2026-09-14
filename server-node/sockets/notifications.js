const WebSocket = require("ws");

// orgId -> Set of client objects
// client object: { ws, userId }
const clients = new Map();

function handleNotificationConnection(ws) {
  let currentOrgId = null;
  let currentUserId = null;

  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === "join") {
        currentOrgId = data.orgId;
        currentUserId = data.userId;
        
        if (!clients.has(currentOrgId)) {
          clients.set(currentOrgId, new Set());
        }
        
        clients.get(currentOrgId).add({ ws, userId: currentUserId });
        
        broadcast(currentOrgId, {
          type: "notification",
          event: "presence:update",
          data: { onlineUsers: getOnlineUsers(currentOrgId), onlineCount: getOnlineUsers(currentOrgId).length },
          timestamp: new Date().toISOString()
        });
      }
    } catch (e) {
      console.error("Invalid notification message", e);
    }
  });

  ws.on("close", () => {
    if (currentOrgId && clients.has(currentOrgId)) {
      const orgClients = clients.get(currentOrgId);
      for (const client of orgClients) {
        if (client.ws === ws) {
          orgClients.delete(client);
          break;
        }
      }
      
      if (orgClients.size === 0) {
        clients.delete(currentOrgId);
      } else {
        broadcast(currentOrgId, {
          type: "notification",
          event: "presence:update",
          data: { onlineUsers: getOnlineUsers(currentOrgId), onlineCount: getOnlineUsers(currentOrgId).length },
          timestamp: new Date().toISOString()
        });
      }
    }
  });
}

function broadcast(orgId, payload) {
  if (clients.has(orgId)) {
    const message = JSON.stringify(payload);
    for (const client of clients.get(orgId)) {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(message);
      }
    }
  }
}

function getOnlineUsers(orgId) {
  const users = new Set();
  if (clients.has(orgId)) {
    for (const client of clients.get(orgId)) {
      users.add(client.userId);
    }
  }
  return Array.from(users);
}

module.exports = {
  handleNotificationConnection,
  broadcast,
  getOnlineUsers
};
