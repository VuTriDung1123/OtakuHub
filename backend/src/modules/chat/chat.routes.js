import { Router } from 'express';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import { validate } from '../../middlewares/validate.js';
import {
  createConversationController,
  listConversationsController,
  listMessagesController,
  markReadController,
} from './chat.controller.js';
import {
  conversationIdParamsSchema,
  createConversationSchema,
  listMessagesQuerySchema,
} from './chat.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', listConversationsController);
router.post(
  '/',
  validate({ body: createConversationSchema }),
  createConversationController,
);
router.get(
  '/:id/messages',
  validate({
    params: conversationIdParamsSchema,
    query: listMessagesQuerySchema,
  }),
  listMessagesController,
);
router.post(
  '/:id/read',
  validate({ params: conversationIdParamsSchema }),
  markReadController,
);

export default router;
