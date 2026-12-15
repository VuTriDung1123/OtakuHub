import { prisma } from '../../config/database.js';
import { AppError } from '../../utils/errors.js';
import { SAFE_USER_SELECT } from '../auth/auth.service.js';

export const PUBLIC_USER_SELECT = {
  id: true,
  username: true,
  avatarUrl: true,
  coverUrl: true,
  bio: true,
  interests: true,
  createdAt: true,
};

export async function getMyProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      ...SAFE_USER_SELECT,
      _count: {
        select: {
          posts: true,
          mediaTrackers: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError(404, 'Không tìm thấy tài khoản', 'USER_NOT_FOUND');
  }

  return user;
}

export async function updateMyProfile(userId, data) {
  if (data.username) {
    const duplicate = await prisma.user.findFirst({
      where: {
        username: { equals: data.username, mode: 'insensitive' },
        NOT: { id: userId },
      },
      select: { id: true },
    });
    if (duplicate) {
      throw new AppError(409, 'Tên hiển thị này đã được sử dụng', 'USERNAME_EXISTS');
    }
  }

  const updateData = {};
  if (data.username !== undefined) updateData.username = data.username;
  if (data.bio !== undefined) updateData.bio = data.bio;
  if (data.avatarUrl !== undefined) updateData.avatarUrl = data.avatarUrl;
  if (data.coverUrl !== undefined) updateData.coverUrl = data.coverUrl;
  if (data.interests !== undefined) {
    updateData.interests = [...new Set(data.interests)];
  }

  return prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      ...SAFE_USER_SELECT,
      _count: {
        select: {
          posts: true,
          mediaTrackers: true,
        },
      },
    },
  });
}

export async function searchUsers(query, currentUserId) {
  return prisma.user.findMany({
    where: {
      username: { contains: query, mode: 'insensitive' },
      NOT: { id: currentUserId },
    },
    select: PUBLIC_USER_SELECT,
    orderBy: { username: 'asc' },
    take: 20,
  });
}

export async function getPublicUserProfile(targetUserId, viewerId) {
  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: {
      ...PUBLIC_USER_SELECT,
      _count: {
        select: {
          posts: true,
          mediaTrackers: true,
        },
      },
      posts: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: {
          author: { select: PUBLIC_USER_SELECT },
          likes: viewerId
            ? { where: { userId: viewerId }, select: { userId: true } }
            : false,
        },
      },
      mediaTrackers: {
        orderBy: { updatedAt: 'desc' },
        take: 30,
      },
    },
  });

  if (!user) {
    throw new AppError(404, 'Không tìm thấy người dùng', 'USER_NOT_FOUND');
  }

  const posts = user.posts.map(post => ({
    ...post,
    isLiked: Array.isArray(post.likes) ? post.likes.length > 0 : false,
    likes: undefined,
  }));

  return {
    ...user,
    posts,
  };
}
