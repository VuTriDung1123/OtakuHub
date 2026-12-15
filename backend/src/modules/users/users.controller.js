import { asyncHandler } from '../../utils/errors.js';
import {
  getMyProfile,
  getPublicUserProfile,
  searchUsers,
  updateMyProfile,
} from './users.service.js';

export const getMeController = asyncHandler(async (req, res) => {
  const user = await getMyProfile(req.user.id);
  return res.status(200).json({ user });
});

export const updateMeController = asyncHandler(async (req, res) => {
  const user = await updateMyProfile(req.user.id, req.body);
  return res.status(200).json({ user });
});

export const searchUsersController = asyncHandler(async (req, res) => {
  const users = await searchUsers(req.query.q, req.user.id);
  return res.status(200).json({ users });
});

export const getUserByIdController = asyncHandler(async (req, res) => {
  const user = await getPublicUserProfile(req.params.id, req.user?.id);
  return res.status(200).json({ user });
});
