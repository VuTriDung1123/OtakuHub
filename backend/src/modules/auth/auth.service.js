import bcrypt from 'bcrypt';
import { prisma } from '../../config/database.js';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/errors.js';
import {
  hashToken,
  parseDurationMs,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../utils/jwt.js';

const BCRYPT_ROUNDS = 12;

export const SAFE_USER_SELECT = {
  id: true,
  username: true,
  email: true,
  avatarUrl: true,
  coverUrl: true,
  bio: true,
  interests: true,
  createdAt: true,
  updatedAt: true,
};

async function issueTokenPair(user, tx = prisma) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const expiresAt = new Date(Date.now() + parseDurationMs(env.JWT_REFRESH_EXPIRES_IN));

  await tx.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt,
    },
  });

  return { accessToken, refreshToken };
}

export async function registerUser({ username, email, password }) {
  const normalizedEmail = email.toLowerCase();

  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { email: normalizedEmail },
        { username: { equals: username, mode: 'insensitive' } },
      ],
    },
    select: { email: true, username: true },
  });

  if (existing) {
    if (existing.email === normalizedEmail) {
      throw new AppError(409, 'Email này đã được đăng ký', 'EMAIL_EXISTS');
    }
    throw new AppError(409, 'Tên hiển thị này đã có người sử dụng', 'USERNAME_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const result = await prisma.$transaction(async tx => {
    const user = await tx.user.create({
      data: {
        username,
        email: normalizedEmail,
        passwordHash,
      },
      select: SAFE_USER_SELECT,
    });

    const tokens = await issueTokenPair(user, tx);
    return { user, ...tokens };
  });

  return result;
}

// Dummy hash to mitigate timing-based user enumeration when email does not exist
const DUMMY_BCRYPT_HASH =
  '$2b$12$C6UzMDM.H6dfI/f/IKcEeO9C2e7qD3e6yR9x0sB1z5J6oQ0oY7n9m';

export async function loginUser({ email, password }) {
  const normalizedEmail = email.toLowerCase();

  const userRecord = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  const hashToCompare = userRecord?.passwordHash || DUMMY_BCRYPT_HASH;
  const isPasswordValid = await bcrypt.compare(password, hashToCompare);

  if (!userRecord || !isPasswordValid) {
    throw new AppError(
      401,
      'Email hoặc mật khẩu không chính xác',
      'INVALID_CREDENTIALS',
    );
  }

  const safeUser = {
    id: userRecord.id,
    username: userRecord.username,
    email: userRecord.email,
    avatarUrl: userRecord.avatarUrl,
    coverUrl: userRecord.coverUrl,
    bio: userRecord.bio,
    interests: userRecord.interests,
    createdAt: userRecord.createdAt,
    updatedAt: userRecord.updatedAt,
  };

  const tokens = await issueTokenPair(safeUser);
  return { user: safeUser, ...tokens };
}

export async function refreshUserSession({ refreshToken }) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(
      401,
      'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại',
      'INVALID_REFRESH_TOKEN',
    );
  }

  const tokenHash = hashToken(refreshToken);
  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: {
      user: { select: SAFE_USER_SELECT },
    },
  });

  if (!storedToken || storedToken.userId !== payload.sub) {
    throw new AppError(401, 'Refresh token không hợp lệ', 'INVALID_REFRESH_TOKEN');
  }

  // Reuse detection: if an already-revoked refresh token is reused, revoke ALL sessions for this user
  if (storedToken.revokedAt) {
    await prisma.refreshToken.updateMany({
      where: { userId: storedToken.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new AppError(
      401,
      'Phát hiện bất thường phiên đăng nhập, vui lòng đăng nhập lại',
      'TOKEN_REUSE_DETECTED',
    );
  }

  if (storedToken.expiresAt.getTime() <= Date.now()) {
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });
    throw new AppError(401, 'Phiên đăng nhập đã hết hạn', 'REFRESH_TOKEN_EXPIRED');
  }

  // Atomic rotation: revoke old token and issue new pair
  const result = await prisma.$transaction(async tx => {
    await tx.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });

    const tokens = await issueTokenPair(storedToken.user, tx);
    return {
      user: storedToken.user,
      ...tokens,
    };
  });

  return result;
}

export async function logoutUser({ userId, refreshToken, allDevices }) {
  if (allDevices && userId) {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { success: true };
  }

  if (refreshToken) {
    const tokenHash = hashToken(refreshToken);
    await prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } else if (userId) {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  return { success: true };
}
