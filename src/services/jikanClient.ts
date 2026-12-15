import axios from 'axios';
import { ENV } from '../config/env';
import { MediaType } from '../utils/constants';

export interface JikanMediaItem {
  malId: number;
  mediaType: MediaType;
  title: string;
  titleJapanese?: string | null;
  coverUrl: string | null;
  score: number | null;
  rank: number | null;
  status: string | null;
  totalUnits: number | null;
  volumes?: number | null;
  year?: number | null;
  season?: string | null;
  synopsis: string | null;
  genres: string[];
  trailerUrl?: string | null;
  malUrl?: string | null;
}

const jikanHttp = axios.create({
  baseURL: ENV.JIKAN_BASE_URL,
  timeout: 15000,
});

// Simple client-side pacing queue to respect Jikan API v4 rate limit (~3 req/sec)
let lastRequestTime = 0;
let queueTail: Promise<void> = Promise.resolve();

function scheduleJikanRequest<T>(fn: () => Promise<T>): Promise<T> {
  const run = async (): Promise<T> => {
    const now = Date.now();
    const waitMs = Math.max(0, 380 - (now - lastRequestTime));
    if (waitMs > 0) {
      await new Promise<void>(resolve => setTimeout(resolve, waitMs));
    }
    lastRequestTime = Date.now();
    try {
      return await fn();
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 429) {
        throw new Error(
          'Jikan API đang giới hạn tần suất (HTTP 429). Vui lòng đợi vài giây rồi nhấn Thử lại.',
        );
      }
      throw error;
    }
  };

  const next = queueTail.then(run, run);
  queueTail = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

function mapRawItem(raw: any, mediaType: MediaType): JikanMediaItem {
  const coverUrl =
    raw?.images?.webp?.large_image_url ||
    raw?.images?.jpg?.large_image_url ||
    raw?.images?.jpg?.image_url ||
    null;

  const isAnime = mediaType === 'ANIME';
  const totalUnits = isAnime
    ? raw?.episodes ?? null
    : mediaType === 'LIGHT_NOVEL'
      ? raw?.volumes ?? raw?.chapters ?? null
      : raw?.chapters ?? raw?.volumes ?? null;

  return {
    malId: Number(raw.mal_id),
    mediaType,
    title: raw.title || raw.title_english || 'Không rõ tiêu đề',
    titleJapanese: raw.title_japanese ?? null,
    coverUrl,
    score: typeof raw.score === 'number' ? raw.score : null,
    rank: typeof raw.rank === 'number' ? raw.rank : null,
    status: raw.status ?? null,
    totalUnits: typeof totalUnits === 'number' ? totalUnits : null,
    volumes: typeof raw.volumes === 'number' ? raw.volumes : null,
    year: typeof raw.year === 'number' ? raw.year : null,
    season: raw.season ?? null,
    synopsis: raw.synopsis ?? null,
    genres: Array.isArray(raw.genres)
      ? raw.genres.map((g: any) => String(g.name))
      : [],
    trailerUrl: raw?.trailer?.url ?? null,
    malUrl: raw?.url ?? null,
  };
}

export const jikanClient = {
  async getSeasonalAnime(limit = 12): Promise<JikanMediaItem[]> {
    return scheduleJikanRequest(async () => {
      const { data } = await jikanHttp.get('/seasons/now', {
        params: { limit, sfw: true },
      });
      return (data?.data || []).map((item: any) => mapRawItem(item, 'ANIME'));
    });
  },

  async getTopAnime(limit = 12): Promise<JikanMediaItem[]> {
    return scheduleJikanRequest(async () => {
      const { data } = await jikanHttp.get('/top/anime', {
        params: { limit, sfw: true },
      });
      return (data?.data || []).map((item: any) => mapRawItem(item, 'ANIME'));
    });
  },

  async getTopManga(limit = 12): Promise<JikanMediaItem[]> {
    return scheduleJikanRequest(async () => {
      const { data } = await jikanHttp.get('/top/manga', {
        params: { type: 'manga', limit },
      });
      return (data?.data || []).map((item: any) => mapRawItem(item, 'MANGA'));
    });
  },

  async getTopLightNovels(limit = 12): Promise<JikanMediaItem[]> {
    return scheduleJikanRequest(async () => {
      const { data } = await jikanHttp.get('/top/manga', {
        params: { type: 'lightnovel', limit },
      });
      return (data?.data || []).map((item: any) =>
        mapRawItem(item, 'LIGHT_NOVEL'),
      );
    });
  },

  async searchMedia(
    query: string,
    mediaType: MediaType,
  ): Promise<JikanMediaItem[]> {
    return scheduleJikanRequest(async () => {
      const endpoint = mediaType === 'ANIME' ? '/anime' : '/manga';
      const params: Record<string, string | number | boolean> = {
        q: query,
        limit: 20,
        sfw: true,
      };
      if (mediaType === 'LIGHT_NOVEL') {
        params.type = 'lightnovel';
      } else if (mediaType === 'MANGA') {
        params.type = 'manga';
      }
      const { data } = await jikanHttp.get(endpoint, { params });
      return (data?.data || []).map((item: any) => mapRawItem(item, mediaType));
    });
  },

  async getMediaDetail(
    malId: number,
    mediaType: MediaType,
  ): Promise<JikanMediaItem> {
    return scheduleJikanRequest(async () => {
      const endpoint =
        mediaType === 'ANIME' ? `/anime/${malId}/full` : `/manga/${malId}/full`;
      const { data } = await jikanHttp.get(endpoint);
      return mapRawItem(data.data, mediaType);
    });
  },
};
