import { create } from 'zustand';

interface PresenceState {
  onlineMap: Record<string, boolean>;
  setUserStatus: (userId: string, isOnline: boolean) => void;
  bulkSeedStatuses: (entries: { userId: string; isOnline: boolean }[]) => void;
  reset: () => void;
}

export const usePresenceStore = create<PresenceState>(set => ({
  onlineMap: {},

  setUserStatus: (userId, isOnline) =>
    set(state => ({
      onlineMap: {
        ...state.onlineMap,
        [userId]: isOnline,
      },
    })),

  bulkSeedStatuses: entries =>
    set(state => {
      const next = { ...state.onlineMap };
      for (const entry of entries) {
        next[entry.userId] = entry.isOnline;
      }
      return { onlineMap: next };
    }),

  reset: () => set({ onlineMap: {} }),
}));
