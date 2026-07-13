import { Router } from 'express';
import { ask, askStream, deleteConversation, getMessages, listConversations } from '../controllers/chatController.js';
import { requireAuth } from '../middleware/auth.js';

export const chatRoutes = Router();

chatRoutes.use(requireAuth);
chatRoutes.get('/conversations', listConversations);
chatRoutes.get('/conversations/:id/messages', getMessages);
chatRoutes.delete('/conversations/:id', deleteConversation);
chatRoutes.post('/ask', ask);
chatRoutes.post('/ask/stream', askStream);
