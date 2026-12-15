import { Platform } from 'react-native';

const defaultHost = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';

export const ENV = {
  API_BASE_URL:
    process.env.OTAKUHUB_API_BASE_URL || `http://${defaultHost}:4000/api`,
  SOCKET_URL: process.env.OTAKUHUB_SOCKET_URL || `http://${defaultHost}:4000`,
  JIKAN_BASE_URL:
    process.env.OTAKUHUB_JIKAN_BASE_URL || 'https://api.jikan.moe/v4',
} as const;
