import { Router } from 'express';
import { optionalAuth } from '../../middlewares/authMiddleware.js';
import { authRateLimiter } from '../../middlewares/rateLimiters.js';
import { validate } from '../../middlewares/validate.js';
import {
  loginController,
  logoutController,
  refreshController,
  registerController,
} from './auth.controller.js';
import {
  loginSchema,
  logoutSchema,
  refreshSchema,
  registerSchema,
} from './auth.schema.js';

const router = Router();

router.post('/register', authRateLimiter, validate({ body: registerSchema }), registerController);
router.post('/login', authRateLimiter, validate({ body: loginSchema }), loginController);
router.post('/refresh', authRateLimiter, validate({ body: refreshSchema }), refreshController);
router.post('/logout', optionalAuth, validate({ body: logoutSchema }), logoutController);

export default router;
