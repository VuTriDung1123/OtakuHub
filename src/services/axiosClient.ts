import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from 'axios';
import { ENV } from '../config/env';
import { useAuthStore } from '../store/useAuthStore';
import {
  clearStoredTokens,
  getStoredTokens,
  saveTokens,
} from './tokenStorage';

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const axiosClient: AxiosInstance = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let refreshPromise: Promise<string | null> | null = null;

async function performTokenRefresh(): Promise<string | null> {
  const stored = await getStoredTokens();
  if (!stored?.refreshToken) {
    return null;
  }

  try {
    const response = await axios.post<{
      accessToken: string;
      refreshToken: string;
    }>(
      `${ENV.API_BASE_URL}/auth/refresh`,
      { refreshToken: stored.refreshToken },
      { timeout: 15000 },
    );

    const { accessToken, refreshToken } = response.data;
    await saveTokens({ accessToken, refreshToken });
    useAuthStore.getState().setAccessToken(accessToken);
    return accessToken;
  } catch {
    await clearStoredTokens();
    useAuthStore.getState().clearSession();
    return null;
  }
}

axiosClient.interceptors.request.use(config => {
  const token = useAuthStore.getState().accessToken;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const isAuthRoute =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/register') ||
      originalRequest?.url?.includes('/auth/refresh');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true;

      if (!refreshPromise) {
        refreshPromise = performTokenRefresh().finally(() => {
          refreshPromise = null;
        });
      }

      const nextToken = await refreshPromise;
      if (nextToken && originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${nextToken}`;
        return axiosClient(originalRequest);
      }
    }

    return Promise.reject(error);
  },
);

export function extractApiError(error: unknown, fallback = 'Đã xảy ra lỗi, vui lòng thử lại'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: { message?: string; details?: Record<string, string[]> } }
      | undefined;

    if (data?.error?.details) {
      const firstFieldError = Object.values(data.error.details).flat()[0];
      if (firstFieldError) {
        return firstFieldError;
      }
    }

    if (data?.error?.message) {
      return data.error.message;
    }

    if (error.response?.status === 429) {
      return 'Hệ thống đang quá tải yêu cầu (HTTP 429). Vui lòng thử lại sau vài giây.';
    }

    if (!error.response) {
      return 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra kết nối mạng.';
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
