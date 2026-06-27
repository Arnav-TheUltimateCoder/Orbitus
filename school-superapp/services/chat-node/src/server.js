import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';
import { chatRouter } from './routes/chatRoutes.js';
import { communityRouter } from './routes/communityRoutes.js';

const app = express();
const port = process.env.CHAT_PORT || 4100;

app.use(cors());
app.use(express.json());
app.use('/chat', chatRouter);
app.use('/communities', communityRouter);

app.get('/health', (_request, response) => {
  response.json({ ok: true, service: 'chat-node' });
});

const server = http.createServer(app);

// Persistent WebSocket Server for chat p2p streaming
const wss = new WebSocketServer({ noServer: true });

const activeConnections = new Map(); // ws -> { roomId, userId }
const BANNED_KEYWORDS = ['cheat', 'leak', 'violence', 'abuse', 'bribe', 'hack', 'fuck', 'shit'];

function validateContentPolicy(text) {
  if (!text) return true;
  const normalized = text.toLowerCase();
  return !BANNED_KEYWORDS.some(word => normalized.includes(word));
}

wss.on('connection', (ws, request) => {
  console.log('New WebSocket chat connection established');

  ws.on('message', (messageBuffer) => {
    try {
      const data = JSON.parse(messageBuffer.toString());
      
      if (data.type === 'join') {
        activeConnections.set(ws, { roomId: data.roomId, userId: data.userId });
        ws.send(JSON.stringify({
          type: 'status',
          status: 'success',
          message: `Connected to channel: ${data.roomId}`
        }));
        return;
      }

      if (data.type === 'message') {
        const clientMeta = activeConnections.get(ws);
        if (!clientMeta) {
          ws.send(JSON.stringify({ type: 'error', message: 'You must join a room first.' }));
          return;
        }

        // Apply strict policy validation algorithm
        const isValid = validateContentPolicy(data.body);
        if (!isValid) {
          ws.send(JSON.stringify({
            type: 'policy_violation',
            error: 'Message blocked by automated school safety filtering (policy: school-safe).'
          }));
          return;
        }

        // Echo/broadcast message to all listening clients in same room
        const broadcastPayload = JSON.stringify({
          type: 'message',
          id: crypto.randomUUID(),
          roomId: clientMeta.roomId,
          senderId: clientMeta.userId,
          body: data.body,
          createdAt: new Date().toISOString()
        });

        for (const [client, meta] of activeConnections.entries()) {
          if (meta.roomId === clientMeta.roomId && client.readyState === 1) { // 1 = OPEN
            client.send(broadcastPayload);
          }
        }
      }
    } catch (err) {
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid payload structure' }));
    }
  });

  ws.on('close', () => {
    activeConnections.delete(ws);
    console.log('WebSocket chat connection closed');
  });
});

// Intercept upgrades on /v1/streaming/chat/p2p
server.on('upgrade', (request, socket, head) => {
  try {
    const urlObj = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    if (urlObj.pathname === '/v1/streaming/chat/p2p') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  } catch (err) {
    socket.destroy();
  }
});

server.listen(port, () => {
  console.log(`Chat & WS service running on http://localhost:${port}`);
});
