import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { darkColors, lightColors, ThemeColors } from '../theme/colors';

const THEME_STORAGE_KEY = 'otakuhub_theme_mode';

interface ThemeState {
  mode: 'light' | 'dark';
  colors: ThemeColors;
  isHydrated: boolean;
  setMode: (mode: 'light' | 'dark') => Promise<void>;
  toggleMode: () => Promise<void>;
  hydrateTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'light',
  colors: lightColors,
  isHydrated: false,

  setMode: async mode => {
    set({
      mode,
      colors: mode === 'dark' ? darkColors : lightColors,
    });
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore storage persistence errors for non-critical theme preference
    }
  },

  toggleMode: async () => {
    const nextMode = get().mode === 'light' ? 'dark' : 'light';
    await get().setMode(nextMode);
  },

  hydrateTheme: async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        set({
          mode: saved,
          colors: saved === 'dark' ? darkColors : lightColors,
          isHydrated: true,
        });
        return;
      }
    } catch {
      // Fallback to Sakura Pastel light theme
    }
    set({ isHydrated: true });
  },
}));
