import { create } from 'zustand';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  coverUrl: string | null;
  bio: string | null;
  interests: string[];
  createdAt: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isHydrating: boolean;
  isAuthenticated: boolean;
  setSession: (user: AuthUser, accessToken: string) => void;
  setUser: (user: AuthUser) => void;
  setAccessToken: (token: string | null) => void;
  setHydrating: (hydrating: boolean) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>(set => ({
  user: null,
  accessToken: null,
  isHydrating: false,
  isAuthenticated: false,

  setSession: (user, accessToken) =>
    set({
      user,
      accessToken,
      isAuthenticated: true,
      isHydrating: false,
    }),

  setUser: user => set({ user }),

  setAccessToken: accessToken =>
    set(state => ({
      accessToken,
      isAuthenticated: Boolean(accessToken && state.user),
    })),

  setHydrating: isHydrating => set({ isHydrating }),

  clearSession: () =>
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isHydrating: false,
    }),
}));
