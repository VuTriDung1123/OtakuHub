import { AuthUser } from '../store/useAuthStore';
import { axiosClient } from './axiosClient';

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  async register(payload: {
    username: string;
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const { data } = await axiosClient.post<AuthResponse>('/auth/register', payload);
    return data;
  },

  async login(payload: { email: string; password: string }): Promise<AuthResponse> {
    const { data } = await axiosClient.post<AuthResponse>('/auth/login', payload);
    return data;
  },

  async refresh(refreshToken: string): Promise<AuthResponse> {
    const { data } = await axiosClient.post<AuthResponse>('/auth/refresh', {
      refreshToken,
    });
    return data;
  },

  async logout(refreshToken?: string): Promise<void> {
    await axiosClient.post('/auth/logout', { refreshToken });
  },
};
