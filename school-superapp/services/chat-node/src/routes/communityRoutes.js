import { Router } from 'express';
import { listCommunities } from '../services/communityService.js';

export const communityRouter = Router();

communityRouter.get('/', (_request, response) => {
  response.json(listCommunities());
});
