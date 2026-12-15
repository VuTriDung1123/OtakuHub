import { PostCategory } from '../utils/constants';
import { axiosClient } from './axiosClient';
import { PublicUserSummary } from './userApi';

export interface PostItem {
  id: string;
  authorId: string;
  content: string;
  category: PostCategory;
  imageUrls: string[];
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt?: string;
  author: PublicUserSummary;
}

export interface CommentItem {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  author: PublicUserSummary;
}

export interface PaginatedResponse<T> {
  items: T[];
  nextCursor: string | null;
}

export const postApi = {
  async listPosts(params: {
    category?: PostCategory;
    cursor?: string | null;
    limit?: number;
  }): Promise<PaginatedResponse<PostItem>> {
    const query: Record<string, string | number> = {
      limit: params.limit ?? 15,
    };
    if (params.category) {
      query.category = params.category;
    }
    if (params.cursor) {
      query.cursor = params.cursor;
    }
    const { data } = await axiosClient.get<PaginatedResponse<PostItem>>(
      '/posts',
      { params: query },
    );
    return data;
  },

  async getPost(postId: string): Promise<PostItem> {
    const { data } = await axiosClient.get<{ post: PostItem }>(
      `/posts/${postId}`,
    );
    return data.post;
  },

  async createPost(payload: {
    content: string;
    category: PostCategory;
    imageUrls: string[];
  }): Promise<PostItem> {
    const { data } = await axiosClient.post<{ post: PostItem }>(
      '/posts',
      payload,
    );
    return data.post;
  },

  async updatePost(
    postId: string,
    payload: {
      content?: string;
      category?: PostCategory;
      imageUrls?: string[];
    },
  ): Promise<PostItem> {
    const { data } = await axiosClient.patch<{ post: PostItem }>(
      `/posts/${postId}`,
      payload,
    );
    return data.post;
  },

  async deletePost(postId: string): Promise<void> {
    await axiosClient.delete(`/posts/${postId}`);
  },

  async toggleLike(postId: string): Promise<{
    postId: string;
    isLiked: boolean;
    likesCount: number;
  }> {
    const { data } = await axiosClient.post<{
      postId: string;
      isLiked: boolean;
      likesCount: number;
    }>(`/posts/${postId}/like`);
    return data;
  },

  async listComments(
    postId: string,
    cursor?: string | null,
  ): Promise<PaginatedResponse<CommentItem>> {
    const { data } = await axiosClient.get<PaginatedResponse<CommentItem>>(
      `/posts/${postId}/comments`,
      { params: cursor ? { cursor, limit: 25 } : { limit: 25 } },
    );
    return data;
  },

  async createComment(postId: string, content: string): Promise<CommentItem> {
    const { data } = await axiosClient.post<{ comment: CommentItem }>(
      `/posts/${postId}/comments`,
      { content },
    );
    return data.comment;
  },

  async updateComment(commentId: string, content: string): Promise<CommentItem> {
    const { data } = await axiosClient.patch<{ comment: CommentItem }>(
      `/comments/${commentId}`,
      { content },
    );
    return data.comment;
  },

  async deleteComment(commentId: string): Promise<void> {
    await axiosClient.delete(`/comments/${commentId}`);
  },
};
