export interface ThemeColors {
  mode: 'light' | 'dark';
  primary: string;
  primaryLight: string;
  primarySoft: string;
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textOnPrimary: string;
  success: string;
  error: string;
  warning: string;
  skeletonBase: string;
  skeletonHighlight: string;
  overlay: string;
}

/**
 * Kawaii / Sakura Pastel palette (SRS Section 2.2)
 */
export const lightColors: ThemeColors = {
  mode: 'light',
  primary: '#FF8FAB', // Sakura Pink
  primaryLight: '#FFC2D1', // Blossom Pastel
  primarySoft: '#FFE5EC',
  background: '#FFF5F7', // Snow Sakura
  surface: '#FFFFFF', // Pure White
  surfaceElevated: '#FFF9FA',
  border: '#F7D6DF',
  textPrimary: '#2D2A32', // Charcoal
  textSecondary: '#7A7282', // Muted Plum
  textOnPrimary: '#FFFFFF',
  success: '#52B788', // Mint
  error: '#E63946', // Coral
  warning: '#F4A261',
  skeletonBase: '#FCE4EC',
  skeletonHighlight: '#FFF0F5',
  overlay: 'rgba(45, 42, 50, 0.45)',
};

/**
 * Yami Kawaii dark palette (SRS Section 2.1 optional dark mode)
 */
export const darkColors: ThemeColors = {
  mode: 'dark',
  primary: '#FF6B9D', // Neon Sakura
  primaryLight: '#5C2C46',
  primarySoft: '#351C2F',
  background: '#161120', // Deep Plum Charcoal
  surface: '#211A2E',
  surfaceElevated: '#2B223B',
  border: '#3D3052',
  textPrimary: '#F7F1F8',
  textSecondary: '#B3A4C2',
  textOnPrimary: '#FFFFFF',
  success: '#52B788',
  error: '#FF5C6C',
  warning: '#F4A261',
  skeletonBase: '#2F2540',
  skeletonHighlight: '#3E3154',
  overlay: 'rgba(10, 6, 18, 0.7)',
};

export const colors = lightColors;
