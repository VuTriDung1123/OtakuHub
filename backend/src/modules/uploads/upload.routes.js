import { Router } from 'express';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import { uploadRateLimiter } from '../../middlewares/rateLimiters.js';
import { uploadSingleImage } from '../../middlewares/uploadMiddleware.js';
import { uploadImageController } from './upload.controller.js';

const router = Router();

router.post(
  '/image',
  requireAuth,
  uploadRateLimiter,
  uploadSingleImage,
  uploadImageController,
);

export default router;
