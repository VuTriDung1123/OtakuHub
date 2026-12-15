import { Server } from 'socket.io';
import { z } from 'zod';
import { env } from '../config/env.js';
import { sendMessagePayloadSchema } from '../modules/chat/chat.schema.js';
import {
  assertConversationMember,
  markConversationRead,
  saveMessage,
} from '../modules/chat/chat.service.js';
import { verifyAccessToken } from '../utils/jwt.js';

const uuidSchema = z.string().uuid();

// Multi-device presence map: userId -> Set<socketId>
const onlineSocketsByUser = new Map();

export function getOnlineUserIds() {
  return new Set(onlineSocketsByUser.keys());
}

function addUserSocket(userId, socketId) {
  let set = onlineSocketsByUser.get(userId);
  const wasOffline = !set || set.size === 0;
  if (!set) {
    set = new Set();
    onlineSocketsByUser.set(userId, set);
  }
  set.add(socketId);
  return wasOffline;
}

function removeUserSocket(userId, socketId) {
  const set = onlineSocketsByUser.get(userId);
  if (!set) {
    return false;
  }
  set.delete(socketId);
  if (set.size === 0) {
    onlineSocketsByUser.delete(userId);
    return true;
  }
  return false;
}

export function attachChatSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.NODE_ENV === 'development' ? true : env.corsOrigins,
      credentials: true,
    },
    maxHttpBufferSize: 1e5, // 100KB max socket payload (images are uploaded via REST first)
  });

  // Strict JWT authentication on Socket.IO handshake
  io.use((socket, next) => {
    const rawAuthHeader = socket.handshake.headers?.authorization;
    const headerToken =
      typeof rawAuthHeader === 'string' && rawAuthHeader.startsWith('Bearer ')
        ? rawAuthHeader.slice(7).trim()
        : null;
    const token = socket.handshake.auth?.token || headerToken;

    if (!token || typeof token !== 'string') {
      return next(new Error('UNAUTHORIZED'));
    }

    try {
      const payload = verifyAccessToken(token);
      socket.user = {
        id: payload.sub,
        username: payload.username,
      };
      return next();
    } catch {
      return next(new Error('UNAUTHORIZED'));
    }
  });

  io.on('connection', socket => {
    const { id: userId, username } = socket.user;
    socket.join(`user:${userId}`);

    const justCameOnline = addUserSocket(userId, socket.id);
    if (justCameOnline) {
      socket.broadcast.emit('user_status_change', {
        userId,
        isOnline: true,
      });
    }

    // Per-socket sliding-window rate limiter (max 20 messages per 10 seconds)
    const recentMessageTimestamps = [];

    socket.on('join_conversation', async (payload, ack) => {
      try {
        const conversationId = uuidSchema.parse(payload?.conversationId);
        await assertConversationMember(conversationId, userId);
        socket.join(`conv:${conversationId}`);
        ack?.({ ok: true, conversationId });
      } catch (err) {
        ack?.({ ok: false, error: err?.message || 'Cannot join conversation' });
      }
    });

    socket.on('leave_conversation', payload => {
      const parsed = uuidSchema.safeParse(payload?.conversationId);
      if (parsed.success) {
        socket.leave(`conv:${parsed.data}`);
      }
    });

    socket.on('send_message', async (payload, ack) => {
      try {
        const now = Date.now();
        while (
          recentMessageTimestamps.length > 0 &&
          now - recentMessageTimestamps[0] > 10_000
        ) {
          recentMessageTimestamps.shift();
        }
        if (recentMessageTimestamps.length >= 20) {
          ack?.({ ok: false, error: 'Bạn gửi tin nhắn quá nhanh, vui lòng chậm lại' });
          return;
        }
        recentMessageTimestamps.push(now);

        const validated = sendMessagePayloadSchema.parse(payload);
        const { message, memberIds } = await saveMessage(
          validated.conversationId,
          userId,
          {
            content: validated.content,
            imageUrl: validated.imageUrl,
          },
        );

        io.to(`conv:${validated.conversationId}`).emit('receive_message', {
          messageObject: message,
        });

        for (const memberId of memberIds) {
          io.to(`user:${memberId}`).emit('conversation_updated', {
            conversationId: validated.conversationId,
            lastMessage: message,
          });
        }

        ack?.({ ok: true, message });
      } catch (err) {
        ack?.({ ok: false, error: err?.message || 'Không thể gửi tin nhắn' });
      }
    });

    socket.on('typing_start', async payload => {
      const parsed = uuidSchema.safeParse(payload?.conversationId);
      if (!parsed.success) return;
      try {
        await assertConversationMember(parsed.data, userId);
        socket.to(`conv:${parsed.data}`).emit('user_typing', {
          conversationId: parsed.data,
          userId,
          username,
          isTyping: true,
        });
      } catch {
        // Ignore unauthorized typing spoofing silently
      }
    });

    socket.on('typing_stop', async payload => {
      const parsed = uuidSchema.safeParse(payload?.conversationId);
      if (!parsed.success) return;
      try {
        await assertConversationMember(parsed.data, userId);
        socket.to(`conv:${parsed.data}`).emit('user_typing', {
          conversationId: parsed.data,
          userId,
          username,
          isTyping: false,
        });
      } catch {
        // Ignore unauthorized typing spoofing silently
      }
    });

    socket.on('mark_read', async payload => {
      const parsed = uuidSchema.safeParse(payload?.conversationId);
      if (!parsed.success) return;
      try {
        await markConversationRead(parsed.data, userId);
      } catch {
        // Ignore invalid room
      }
    });

    socket.on('disconnect', () => {
      const wentOffline = removeUserSocket(userId, socket.id);
      if (wentOffline) {
        socket.broadcast.emit('user_status_change', {
          userId,
          isOnline: false,
        });
      }
    });
  });

  return io;
}
