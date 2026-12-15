import { Router } from 'express';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import { validate } from '../../middlewares/validate.js';
import {
  getMeController,
  getUserByIdController,
  searchUsersController,
  updateMeController,
} from './users.controller.js';
import {
  searchUsersQuerySchema,
  updateProfileSchema,
  userIdParamsSchema,
} from './users.schema.js';

const router = Router();

router.get('/me', requireAuth, getMeController);
router.patch('/me', requireAuth, validate({ body: updateProfileSchema }), updateMeController);
router.get('/search', requireAuth, validate({ query: searchUsersQuerySchema }), searchUsersController);
router.get('/:id', requireAuth, validate({ params: userIdParamsSchema }), getUserByIdController);

export default router;
