import { getOnlineUserIds } from '../../sockets/chatSocket.js';
import { asyncHandler } from '../../utils/errors.js';
import {
  createConversation,
  listConversations,
  listMessages,
  markConversationRead,
} from './chat.service.js';

export const listConversationsController = asyncHandler(async (req, res) => {
  const conversations = await listConversations(req.user.id, getOnlineUserIds());
  return res.status(200).json({ conversations });
});

export const createConversationController = asyncHandler(async (req, res) => {
  const conversation = await createConversation(req.user.id, req.body);
  return res.status(201).json({ conversation });
});

export const listMessagesController = asyncHandler(async (req, res) => {
  const result = await listMessages(req.params.id, req.user.id, req.query);
  return res.status(200).json(result);
});

export const markReadController = asyncHandler(async (req, res) => {
  const result = await markConversationRead(req.params.id, req.user.id);
  return res.status(200).json(result);
});
