import { prisma } from '../../config/database.js';
import { AppError } from '../../utils/errors.js';
import { PUBLIC_USER_SELECT } from '../users/users.service.js';

export async function assertConversationMember(conversationId, userId) {
  const membership = await prisma.conversationMember.findUnique({
    where: {
      conversationId_userId: {
        conversationId,
        userId,
      },
    },
  });

  if (!membership) {
    throw new AppError(
      403,
      'Bạn không phải thành viên của cuộc trò chuyện này',
      'FORBIDDEN',
    );
  }
  return membership;
}

export async function listConversations(userId, onlineUserIds = new Set()) {
  const conversations = await prisma.conversation.findMany({
    where: {
      members: {
        some: { userId },
      },
    },
    orderBy: { lastMessageAt: 'desc' },
    include: {
      members: {
        include: {
          user: { select: PUBLIC_USER_SELECT },
        },
      },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: {
          sender: { select: PUBLIC_USER_SELECT },
        },
      },
    },
  });

  const enriched = await Promise.all(
    conversations.map(async conv => {
      const myMembership = conv.members.find(m => m.userId === userId);
      const lastReadAt = myMembership?.lastReadAt ?? new Date(0);

      const unreadCount = await prisma.message.count({
        where: {
          conversationId: conv.id,
          senderId: { not: userId },
          createdAt: { gt: lastReadAt },
        },
      });

      const peer = !conv.isGroup
        ? conv.members.find(m => m.userId !== userId)?.user ?? null
        : null;

      return {
        id: conv.id,
        name: conv.isGroup ? conv.name : peer?.username || 'Người dùng',
        isGroup: conv.isGroup,
        avatarUrl: conv.isGroup ? conv.avatarUrl : peer?.avatarUrl ?? null,
        peerUserId: peer?.id ?? null,
        isOnline: peer ? onlineUserIds.has(peer.id) : false,
        lastMessageAt: conv.lastMessageAt,
        createdAt: conv.createdAt,
        lastMessage: conv.messages[0] ?? null,
        unreadCount,
        members: conv.members.map(m => ({
          userId: m.userId,
          role: m.role,
          joinedAt: m.joinedAt,
          user: m.user,
          isOnline: onlineUserIds.has(m.userId),
        })),
      };
    }),
  );

  return enriched;
}

export async function createConversation(userId, data) {
  if (!data.isGroup) {
    if (data.participantId === userId) {
      throw new AppError(
        400,
        'Không thể tự tạo cuộc trò chuyện 1-1 với chính mình',
        'INVALID_PARTICIPANT',
      );
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: data.participantId },
      select: { id: true },
    });
    if (!targetUser) {
      throw new AppError(404, 'Không tìm thấy người dùng', 'USER_NOT_FOUND');
    }

    // Reuse existing 1-1 room if already created
    const existing = await prisma.conversation.findFirst({
      where: {
        isGroup: false,
        AND: [
          { members: { some: { userId } } },
          { members: { some: { userId: data.participantId } } },
        ],
      },
      include: {
        members: {
          include: { user: { select: PUBLIC_USER_SELECT } },
        },
      },
    });

    if (existing) {
      return existing;
    }

    return prisma.conversation.create({
      data: {
        isGroup: false,
        members: {
          create: [
            { userId, role: 'MEMBER' },
            { userId: data.participantId, role: 'MEMBER' },
          ],
        },
      },
      include: {
        members: {
          include: { user: { select: PUBLIC_USER_SELECT } },
        },
      },
    });
  }

  // Group chat creation
  const uniqueMemberIds = [
    ...new Set((data.memberIds || []).filter(id => id !== userId)),
  ];

  const validUsers = await prisma.user.findMany({
    where: { id: { in: uniqueMemberIds } },
    select: { id: true },
  });

  if (validUsers.length === 0) {
    throw new AppError(
      400,
      'Không tìm thấy thành viên hợp lệ để tạo nhóm',
      'INVALID_MEMBERS',
    );
  }

  return prisma.conversation.create({
    data: {
      isGroup: true,
      name: data.name,
      avatarUrl: data.avatarUrl ?? null,
      members: {
        create: [
          { userId, role: 'ADMIN' },
          ...validUsers.map(u => ({ userId: u.id, role: 'MEMBER' })),
        ],
      },
    },
    include: {
      members: {
        include: { user: { select: PUBLIC_USER_SELECT } },
      },
    },
  });
}

export async function listMessages(conversationId, userId, { cursor, limit }) {
  await assertConversationMember(conversationId, userId);

  const rows = await prisma.message.findMany({
    where: { conversationId },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: {
      sender: { select: PUBLIC_USER_SELECT },
    },
  });

  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return { items, nextCursor };
}

export async function saveMessage(conversationId, userId, { content, imageUrl }) {
  await assertConversationMember(conversationId, userId);

  const now = new Date();
  const [message, members] = await prisma.$transaction([
    prisma.message.create({
      data: {
        conversationId,
        senderId: userId,
        content: content?.trim() || null,
        imageUrl: imageUrl || null,
      },
      include: {
        sender: { select: PUBLIC_USER_SELECT },
      },
    }),
    prisma.conversationMember.findMany({
      where: { conversationId },
      select: { userId: true },
    }),
    prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: now },
    }),
    prisma.conversationMember.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { lastReadAt: now },
    }),
  ]);

  return {
    message,
    memberIds: members.map(m => m.userId),
  };
}

export async function markConversationRead(conversationId, userId) {
  await assertConversationMember(conversationId, userId);
  await prisma.conversationMember.update({
    where: { conversationId_userId: { conversationId, userId } },
    data: { lastReadAt: new Date() },
  });
  return { success: true };
}
