import { AppError } from '../utils/errors.js';
import { verifyAccessToken } from '../utils/jwt.js';

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  return header.slice(7).trim() || null;
}

export function requireAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return next(
      new AppError(401, 'Vui lòng đăng nhập để tiếp tục', 'UNAUTHORIZED'),
    );
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      username: payload.username,
    };
    return next();
  } catch {
    return next(
      new AppError(401, 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ', 'TOKEN_EXPIRED'),
    );
  }
}

export function optionalAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      username: payload.username,
    };
  } catch {
    req.user = null;
  }
  return next();
}
