import { Router } from 'express';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import { validate } from '../../middlewares/validate.js';
import {
  createCommentController,
  createPostController,
  deletePostController,
  getPostByIdController,
  listCommentsController,
  listPostsController,
  togglePostLikeController,
  updatePostController,
} from './posts.controller.js';
import {
  createCommentSchema,
  createPostSchema,
  listCommentsQuerySchema,
  listPostsQuerySchema,
  postIdParamsSchema,
  updatePostSchema,
} from './posts.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate({ query: listPostsQuerySchema }), listPostsController);
router.post('/', validate({ body: createPostSchema }), createPostController);
router.get('/:id', validate({ params: postIdParamsSchema }), getPostByIdController);
router.patch(
  '/:id',
  validate({ params: postIdParamsSchema, body: updatePostSchema }),
  updatePostController,
);
router.delete(
  '/:id',
  validate({ params: postIdParamsSchema }),
  deletePostController,
);
router.post(
  '/:id/like',
  validate({ params: postIdParamsSchema }),
  togglePostLikeController,
);
router.get(
  '/:id/comments',
  validate({ params: postIdParamsSchema, query: listCommentsQuerySchema }),
  listCommentsController,
);
router.post(
  '/:id/comments',
  validate({ params: postIdParamsSchema, body: createCommentSchema }),
  createCommentController,
);

export default router;
