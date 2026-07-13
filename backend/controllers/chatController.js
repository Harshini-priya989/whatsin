import { z } from 'zod';
import { ChatService } from '../services/chatService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const service = new ChatService();

const askSchema = z.object({
  question: z.string().min(1).max(4000),
  conversationId: z.string().optional().nullable()
});

export const listConversations = asyncHandler(async (req, res) => {
  res.json({ conversations: await service.listConversations(req.user._id) });
});

export const getMessages = asyncHandler(async (req, res) => {
  res.json({ messages: await service.getMessages(req.user._id, req.params.id) });
});

export const deleteConversation = asyncHandler(async (req, res) => {
  await service.deleteConversation(req.user._id, req.params.id);
  res.status(204).send();
});

export const ask = asyncHandler(async (req, res) => {
  const input = askSchema.parse(req.body);
  res.json(await service.answer({ owner: req.user._id, ...input }));
});

export const askStream = asyncHandler(async (req, res) => {
  const input = askSchema.parse(req.body);
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  await service.answer({ owner: req.user._id, ...input, res });
  res.end();
});
