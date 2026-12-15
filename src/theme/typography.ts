import { TextStyle } from 'react-native';

export const typography: Record<string, TextStyle> = {
  h1: {
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  h2: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
  },
  h3: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 24,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
  },
  body: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 21,
  },
  bodyBold: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 21,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  micro: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 14,
  },
};
