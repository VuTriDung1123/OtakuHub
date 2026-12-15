import { prisma } from '../../config/database.js';
import { AppError } from '../../utils/errors.js';
import { PUBLIC_USER_SELECT } from '../users/users.service.js';

function formatPost(post) {
  return {
    id: post.id,
    authorId: post.authorId,
    content: post.content,
    category: post.category,
    imageUrls: post.imageUrls,
    likesCount: post.likesCount,
    commentsCount: post.commentsCount,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    author: post.author,
    isLiked: Array.isArray(post.likes) ? post.likes.length > 0 : false,
  };
}

export async function listPosts({ category, cursor, limit, userId }) {
  const where = category ? { category } : {};

  const rows = await prisma.post.findMany({
    where,
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: {
      author: { select: PUBLIC_USER_SELECT },
      likes: userId
        ? { where: { userId }, select: { userId: true } }
        : false,
    },
  });

  const hasMore = rows.length > limit;
  const items = (hasMore ? rows.slice(0, limit) : rows).map(formatPost);
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return { items, nextCursor };
}

export async function getPostById(postId, userId) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      author: { select: PUBLIC_USER_SELECT },
      likes: userId
        ? { where: { userId }, select: { userId: true } }
        : false,
    },
  });

  if (!post) {
    throw new AppError(404, 'Không tìm thấy bài viết', 'POST_NOT_FOUND');
  }

  return formatPost(post);
}

export async function createPost(userId, data) {
  const post = await prisma.post.create({
    data: {
      authorId: userId,
      content: data.content,
      category: data.category,
      imageUrls: data.imageUrls,
    },
    include: {
      author: { select: PUBLIC_USER_SELECT },
    },
  });

  return formatPost({ ...post, likes: [] });
}

export async function updatePost(postId, userId, data) {
  const existing = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, authorId: true },
  });

  if (!existing) {
    throw new AppError(404, 'Không tìm thấy bài viết', 'POST_NOT_FOUND');
  }

  if (existing.authorId !== userId) {
    throw new AppError(
      403,
      'Bạn không có quyền chỉnh sửa bài viết này',
      'FORBIDDEN',
    );
  }

  const updateData = {};
  if (data.content !== undefined) updateData.content = data.content;
  if (data.category !== undefined) updateData.category = data.category;
  if (data.imageUrls !== undefined) updateData.imageUrls = data.imageUrls;

  const updated = await prisma.post.update({
    where: { id: postId },
    data: updateData,
    include: {
      author: { select: PUBLIC_USER_SELECT },
      likes: { where: { userId }, select: { userId: true } },
    },
  });

  return formatPost(updated);
}

export async function deletePost(postId, userId) {
  const existing = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, authorId: true },
  });

  if (!existing) {
    throw new AppError(404, 'Không tìm thấy bài viết', 'POST_NOT_FOUND');
  }

  if (existing.authorId !== userId) {
    throw new AppError(403, 'Bạn không có quyền xóa bài viết này', 'FORBIDDEN');
  }

  await prisma.post.delete({ where: { id: postId } });
  return { deleted: true, id: postId };
}

export async function togglePostLike(postId, userId) {
  return prisma.$transaction(async tx => {
    const post = await tx.post.findUnique({
      where: { id: postId },
      select: { id: true, likesCount: true },
    });

    if (!post) {
      throw new AppError(404, 'Không tìm thấy bài viết', 'POST_NOT_FOUND');
    }

    const existingLike = await tx.postLike.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    if (existingLike) {
      await tx.postLike.delete({
        where: { userId_postId: { userId, postId } },
      });
      const nextCount = Math.max(0, post.likesCount - 1);
      await tx.post.update({
        where: { id: postId },
        data: { likesCount: nextCount },
      });
      return { postId, isLiked: false, likesCount: nextCount };
    }

    await tx.postLike.create({
      data: { userId, postId },
    });
    const updated = await tx.post.update({
      where: { id: postId },
      data: { likesCount: { increment: 1 } },
      select: { likesCount: true },
    });
    return { postId, isLiked: true, likesCount: updated.likesCount };
  });
}

export async function listComments(postId, { cursor, limit }) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true },
  });
  if (!post) {
    throw new AppError(404, 'Không tìm thấy bài viết', 'POST_NOT_FOUND');
  }

  const rows = await prisma.comment.findMany({
    where: { postId },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    include: {
      author: { select: PUBLIC_USER_SELECT },
    },
  });

  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return { items, nextCursor };
}

export async function createComment(postId, userId, content) {
  return prisma.$transaction(async tx => {
    const post = await tx.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });
    if (!post) {
      throw new AppError(404, 'Không tìm thấy bài viết', 'POST_NOT_FOUND');
    }

    const comment = await tx.comment.create({
      data: {
        postId,
        authorId: userId,
        content,
      },
      include: {
        author: { select: PUBLIC_USER_SELECT },
      },
    });

    await tx.post.update({
      where: { id: postId },
      data: { commentsCount: { increment: 1 } },
    });

    return comment;
  });
}

export async function updateComment(commentId, userId, content) {
  const existing = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { id: true, authorId: true },
  });

  if (!existing) {
    throw new AppError(404, 'Không tìm thấy bình luận', 'COMMENT_NOT_FOUND');
  }

  if (existing.authorId !== userId) {
    throw new AppError(
      403,
      'Bạn không có quyền chỉnh sửa bình luận này',
      'FORBIDDEN',
    );
  }

  return prisma.comment.update({
    where: { id: commentId },
    data: { content },
    include: {
      author: { select: PUBLIC_USER_SELECT },
    },
  });
}

export async function deleteComment(commentId, userId) {
  return prisma.$transaction(async tx => {
    const existing = await tx.comment.findUnique({
      where: { id: commentId },
      select: { id: true, authorId: true, postId: true },
    });

    if (!existing) {
      throw new AppError(404, 'Không tìm thấy bình luận', 'COMMENT_NOT_FOUND');
    }

    if (existing.authorId !== userId) {
      throw new AppError(
        403,
        'Bạn không có quyền xóa bình luận này',
        'FORBIDDEN',
      );
    }

    await tx.comment.delete({ where: { id: commentId } });
    const post = await tx.post.findUnique({
      where: { id: existing.postId },
      select: { commentsCount: true },
    });
    if (post) {
      await tx.post.update({
        where: { id: existing.postId },
        data: { commentsCount: Math.max(0, post.commentsCount - 1) },
      });
    }

    return { deleted: true, id: commentId, postId: existing.postId };
  });
}
