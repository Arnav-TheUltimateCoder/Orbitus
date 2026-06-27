import { Router } from 'express';
import { createMessage, listMessages } from '../services/chatService.js';

export const chatRouter = Router();

chatRouter.get('/:roomId/messages', (request, response) => {
  response.json(listMessages(request.params.roomId));
});

chatRouter.post('/:roomId/messages', (request, response) => {
  response.status(201).json(createMessage(request.params.roomId, request.body));
});
