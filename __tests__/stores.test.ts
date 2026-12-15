import { useAuthStore } from '../src/store/useAuthStore';
import { usePresenceStore } from '../src/store/usePresenceStore';
import { useThemeStore } from '../src/store/useThemeStore';
import { darkColors, lightColors } from '../src/theme/colors';

describe('Zustand Stores (Theme, Auth, Presence)', () => {
  test('useThemeStore toggles between Sakura Pastel light and Yami Kawaii dark', async () => {
    await useThemeStore.getState().setMode('light');
    expect(useThemeStore.getState().colors.primary).toBe(lightColors.primary);
    expect(useThemeStore.getState().colors.background).toBe('#FFF5F7');

    await useThemeStore.getState().toggleMode();
    expect(useThemeStore.getState().mode).toBe('dark');
    expect(useThemeStore.getState().colors.background).toBe(
      darkColors.background,
    );
  });

  test('useAuthStore manages session cleanly', () => {
    useAuthStore.getState().clearSession();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);

    useAuthStore.getState().setSession(
      {
        id: 'user-1',
        username: 'trailblazer',
        email: 'tb@otakuhub.vn',
        avatarUrl: null,
        coverUrl: null,
        bio: null,
        interests: ['Honkai: Star Rail'],
        createdAt: new Date().toISOString(),
      },
      'mock-access-token',
    );
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user?.username).toBe('trailblazer');

    useAuthStore.getState().clearSession();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  test('usePresenceStore tracks user online/offline transitions', () => {
    usePresenceStore.getState().reset();
    usePresenceStore.getState().setUserStatus('u1', true);
    expect(usePresenceStore.getState().onlineMap.u1).toBe(true);

    usePresenceStore.getState().setUserStatus('u1', false);
    expect(usePresenceStore.getState().onlineMap.u1).toBe(false);
  });
});
