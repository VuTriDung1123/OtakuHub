import { MediaType, TrackerStatus } from '../utils/constants';
import { axiosClient } from './axiosClient';

export interface TrackerEntry {
  id: string;
  userId: string;
  malId: number;
  mediaType: MediaType;
  title: string;
  coverUrl: string | null;
  status: TrackerStatus;
  progress: number;
  totalUnits: number | null;
  personalScore: number | null;
  note: string | null;
  updatedAt: string;
}

export const trackerApi = {
  async list(params?: {
    mediaType?: MediaType;
    status?: TrackerStatus;
  }): Promise<TrackerEntry[]> {
    const { data } = await axiosClient.get<{ items: TrackerEntry[] }>(
      '/tracker',
      { params },
    );
    return data.items;
  },

  async save(payload: {
    malId: number;
    mediaType: MediaType;
    title: string;
    coverUrl?: string | null;
    status: TrackerStatus;
    progress: number;
    totalUnits?: number | null;
    personalScore?: number | null;
    note?: string | null;
  }): Promise<TrackerEntry> {
    const { data } = await axiosClient.post<{ item: TrackerEntry }>(
      '/tracker',
      payload,
    );
    return data.item;
  },

  async update(
    id: string,
    payload: {
      status?: TrackerStatus;
      progress?: number;
      incrementBy?: number;
      totalUnits?: number | null;
      personalScore?: number | null;
      note?: string | null;
    },
  ): Promise<TrackerEntry> {
    const { data } = await axiosClient.patch<{ item: TrackerEntry }>(
      `/tracker/${id}`,
      payload,
    );
    return data.item;
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`/tracker/${id}`);
  },
};
