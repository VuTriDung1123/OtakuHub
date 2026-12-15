import { io, Socket } from 'socket.io-client';
import { ENV } from '../config/env';
import { usePresenceStore } from '../store/usePresenceStore';
import { ChatMessage } from './chatApi';

export interface TypingEventPayload {
  conversationId: string;
  userId: string;
  username: string;
  isTyping: boolean;
}

export interface ConversationUpdatedPayload {
  conversationId: string;
  lastMessage: ChatMessage;
}

class SocketService {
  private socket: Socket | null = null;
  private currentToken: string | null = null;

  connect(accessToken: string) {
    if (!accessToken) {
      return;
    }

    if (this.socket && this.currentToken === accessToken && this.socket.connected) {
      return;
    }

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }

    this.currentToken = accessToken;
    this.socket = io(ENV.SOCKET_URL, {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1500,
    });

    this.socket.on(
      'user_status_change',
      (payload: { userId: string; isOnline: boolean }) => {
        if (payload?.userId) {
          usePresenceStore
            .getState()
            .setUserStatus(payload.userId, Boolean(payload.isOnline));
        }
      },
    );
  }

  disconnect() {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
    this.currentToken = null;
    usePresenceStore.getState().reset();
  }

  joinConversation(conversationId: string): Promise<{ ok: boolean; error?: string }> {
    return new Promise(resolve => {
      if (!this.socket) {
        resolve({ ok: false, error: 'Socket chưa kết nối' });
        return;
      }
      this.socket.emit(
        'join_conversation',
        { conversationId },
        (res?: { ok: boolean; error?: string }) => {
          resolve(res || { ok: true });
        },
      );
    });
  }

  leaveConversation(conversationId: string) {
    this.socket?.emit('leave_conversation', { conversationId });
  }

  sendMessage(payload: {
    conversationId: string;
    content?: string;
    imageUrl?: string;
  }): Promise<{ ok: boolean; message?: ChatMessage; error?: string }> {
    return new Promise(resolve => {
      if (!this.socket) {
        resolve({ ok: false, error: 'Mất kết nối tới máy chủ chat' });
        return;
      }
      this.socket.emit(
        'send_message',
        payload,
        (res?: { ok: boolean; message?: ChatMessage; error?: string }) => {
          resolve(res || { ok: false, error: 'Không nhận được phản hồi từ server' });
        },
      );
    });
  }

  emitTyping(conversationId: string, isTyping: boolean) {
    this.socket?.emit(isTyping ? 'typing_start' : 'typing_stop', {
      conversationId,
    });
  }

  markRead(conversationId: string) {
    this.socket?.emit('mark_read', { conversationId });
  }

  onReceiveMessage(handler: (message: ChatMessage) => void): () => void {
    const listener = (payload: { messageObject: ChatMessage }) => {
      if (payload?.messageObject) {
        handler(payload.messageObject);
      }
    };
    this.socket?.on('receive_message', listener);
    return () => {
      this.socket?.off('receive_message', listener);
    };
  }

  onUserTyping(handler: (payload: TypingEventPayload) => void): () => void {
    this.socket?.on('user_typing', handler);
    return () => {
      this.socket?.off('user_typing', handler);
    };
  }

  onConversationUpdated(
    handler: (payload: ConversationUpdatedPayload) => void,
  ): () => void {
    this.socket?.on('conversation_updated', handler);
    return () => {
      this.socket?.off('conversation_updated', handler);
    };
  }
}

export const socketService = new SocketService();
