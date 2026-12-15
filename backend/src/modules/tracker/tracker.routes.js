import { Router } from 'express';
import { requireAuth } from '../../middlewares/authMiddleware.js';
import { validate } from '../../middlewares/validate.js';
import {
  createTrackerController,
  deleteTrackerController,
  listTrackersController,
  updateTrackerController,
} from './tracker.controller.js';
import {
  createTrackerSchema,
  listTrackerQuerySchema,
  trackerIdParamsSchema,
  updateTrackerSchema,
} from './tracker.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate({ query: listTrackerQuerySchema }), listTrackersController);
router.post('/', validate({ body: createTrackerSchema }), createTrackerController);
router.patch(
  '/:id',
  validate({ params: trackerIdParamsSchema, body: updateTrackerSchema }),
  updateTrackerController,
);
router.delete(
  '/:id',
  validate({ params: trackerIdParamsSchema }),
  deleteTrackerController,
);

export default router;
