import { useThemeStore } from '../store/useThemeStore';
import { darkColors, lightColors, ThemeColors } from './colors';
import { radius, shadows, spacing } from './spacing';
import { typography } from './typography';

export { darkColors, lightColors, radius, shadows, spacing, typography };
export type { ThemeColors };

export function useAppTheme() {
  const mode = useThemeStore(state => state.mode);
  const colors = useThemeStore(state => state.colors);
  const toggleMode = useThemeStore(state => state.toggleMode);
  return {
    mode,
    isDark: mode === 'dark',
    colors,
    spacing,
    radius,
    shadows,
    typography,
    toggleMode,
  };
}
