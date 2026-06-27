const roomMessages = new Map();

export function listMessages(roomId) {
  return roomMessages.get(roomId) || [];
}

export function createMessage(roomId, payload) {
  const message = {
    id: crypto.randomUUID(),
    roomId,
    senderId: payload.senderId,
    body: payload.body,
    policy: payload.policy || 'school-safe',
    createdAt: new Date().toISOString(),
  };
  const nextMessages = [...listMessages(roomId), message];
  roomMessages.set(roomId, nextMessages);
  return message;
}
