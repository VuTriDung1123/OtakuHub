import { Router } from 'express';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import { validate } from '../../middlewares/validate.js';
import {
  deleteCommentController,
  updateCommentController,
} from './posts.controller.js';
import {
  commentIdParamsSchema,
  createCommentSchema,
} from './posts.schema.js';

const router = Router();

router.use(requireAuth);

router.patch(
  '/:id',
  validate({ params: commentIdParamsSchema, body: createCommentSchema }),
  updateCommentController,
);
router.delete(
  '/:id',
  validate({ params: commentIdParamsSchema }),
  deleteCommentController,
);

export default router;
