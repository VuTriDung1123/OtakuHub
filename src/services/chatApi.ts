import { axiosClient } from './axiosClient';
import { PaginatedResponse } from './postApi';
import { PublicUserSummary } from './userApi';

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string | null;
  imageUrl: string | null;
  createdAt: string;
  sender: PublicUserSummary;
}

export interface ConversationMemberItem {
  userId: string;
  role: 'ADMIN' | 'MEMBER';
  joinedAt: string;
  user: PublicUserSummary;
  isOnline?: boolean;
}

export interface ConversationSummary {
  id: string;
  name: string;
  isGroup: boolean;
  avatarUrl: string | null;
  peerUserId: string | null;
  isOnline: boolean;
  lastMessageAt: string;
  createdAt: string;
  lastMessage: ChatMessage | null;
  unreadCount: number;
  members: ConversationMemberItem[];
}

export const chatApi = {
  async listConversations(): Promise<ConversationSummary[]> {
    const { data } = await axiosClient.get<{
      conversations: ConversationSummary[];
    }>('/conversations');
    return data.conversations;
  },

  async createDirectConversation(participantId: string) {
    const { data } = await axiosClient.post<{
      conversation: {
        id: string;
        name: string | null;
        isGroup: boolean;
        members: { userId: string; user: PublicUserSummary }[];
      };
    }>('/conversations', {
      isGroup: false,
      participantId,
    });
    return data.conversation;
  },

  async createGroupConversation(payload: {
    name: string;
    avatarUrl?: string | null;
    memberIds: string[];
  }) {
    const { data } = await axiosClient.post<{
      conversation: {
        id: string;
        name: string;
        isGroup: boolean;
      };
    }>('/conversations', {
      isGroup: true,
      ...payload,
    });
    return data.conversation;
  },

  async listMessages(
    conversationId: string,
    cursor?: string | null,
    limit = 25,
  ): Promise<PaginatedResponse<ChatMessage>> {
    const { data } = await axiosClient.get<PaginatedResponse<ChatMessage>>(
      `/conversations/${conversationId}/messages`,
      { params: cursor ? { cursor, limit } : { limit } },
    );
    return data;
  },

  async markRead(conversationId: string): Promise<void> {
    await axiosClient.post(`/conversations/${conversationId}/read`);
  },
};
