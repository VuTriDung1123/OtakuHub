import { AuthUser } from '../store/useAuthStore';
import { MediaType, PostCategory, TrackerStatus } from '../utils/constants';
import { axiosClient } from './axiosClient';

export interface PublicUserSummary {
  id: string;
  username: string;
  avatarUrl: string | null;
  coverUrl: string | null;
  bio: string | null;
  interests: string[];
  createdAt: string;
}

export interface ProfilePostItem {
  id: string;
  authorId: string;
  content: string;
  category: PostCategory;
  imageUrls: string[];
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  createdAt: string;
  author: PublicUserSummary;
}

export interface ProfileTrackerItem {
  id: string;
  malId: number;
  mediaType: MediaType;
  title: string;
  coverUrl: string | null;
  status: TrackerStatus;
  progress: number;
  totalUnits: number | null;
  personalScore: number | null;
  note: string | null;
  updatedAt: string;
}

export interface UserProfileDetail extends PublicUserSummary {
  _count: {
    posts: number;
    mediaTrackers: number;
  };
  posts: ProfilePostItem[];
  mediaTrackers: ProfileTrackerItem[];
}

export interface MyProfileResponse extends AuthUser {
  _count: {
    posts: number;
    mediaTrackers: number;
  };
}

export const userApi = {
  async getMe(): Promise<MyProfileResponse> {
    const { data } = await axiosClient.get<{ user: MyProfileResponse }>('/users/me');
    return data.user;
  },

  async updateMe(payload: {
    username?: string;
    bio?: string | null;
    avatarUrl?: string | null;
    coverUrl?: string | null;
    interests?: string[];
  }): Promise<MyProfileResponse> {
    const { data } = await axiosClient.patch<{ user: MyProfileResponse }>(
      '/users/me',
      payload,
    );
    return data.user;
  },

  async searchUsers(query: string): Promise<PublicUserSummary[]> {
    const { data } = await axiosClient.get<{ users: PublicUserSummary[] }>(
      '/users/search',
      { params: { q: query } },
    );
    return data.users;
  },

  async getUserProfile(userId: string): Promise<UserProfileDetail> {
    const { data } = await axiosClient.get<{ user: UserProfileDetail }>(
      `/users/${userId}`,
    );
    return data.user;
  },
};
