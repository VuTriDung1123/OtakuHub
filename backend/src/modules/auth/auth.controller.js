import { asyncHandler } from '../../utils/errors.js';
import {
  loginUser,
  logoutUser,
  refreshUserSession,
  registerUser,
} from './auth.service.js';

export const registerController = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body);
  return res.status(201).json(result);
});

export const loginController = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);
  return res.status(200).json(result);
});

export const refreshController = asyncHandler(async (req, res) => {
  const result = await refreshUserSession(req.body);
  return res.status(200).json(result);
});

export const logoutController = asyncHandler(async (req, res) => {
  const result = await logoutUser({
    userId: req.user?.id,
    refreshToken: req.body?.refreshToken,
    allDevices: req.body?.allDevices,
  });
  return res.status(200).json(result);
});
