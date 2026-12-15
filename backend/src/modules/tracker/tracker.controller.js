import { asyncHandler } from '../../utils/errors.js';
import {
  deleteTracker,
  listTrackers,
  updateTracker,
  upsertTracker,
} from './tracker.service.js';

export const listTrackersController = asyncHandler(async (req, res) => {
  const items = await listTrackers(req.user.id, req.query);
  return res.status(200).json({ items });
});

export const createTrackerController = asyncHandler(async (req, res) => {
  const item = await upsertTracker(req.user.id, req.body);
  return res.status(201).json({ item });
});

export const updateTrackerController = asyncHandler(async (req, res) => {
  const item = await updateTracker(req.params.id, req.user.id, req.body);
  return res.status(200).json({ item });
});

export const deleteTrackerController = asyncHandler(async (req, res) => {
  const result = await deleteTracker(req.params.id, req.user.id);
  return res.status(200).json(result);
});
