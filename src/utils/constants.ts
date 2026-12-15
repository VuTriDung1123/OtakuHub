export type PostCategory =
  | 'ANIME_REVIEW'
  | 'GACHA_FLEX'
  | 'MANGA_DISCUSSION'
  | 'FANART'
  | 'GENERAL';

export const POST_CATEGORIES: {
  key: 'ALL' | PostCategory;
  label: string;
  color: string;
}[] = [
  { key: 'ALL', label: 'Tất cả', color: '#FF8FAB' },
  { key: 'ANIME_REVIEW', label: 'Review Anime', color: '#FF7096' },
  { key: 'GACHA_FLEX', label: 'Gacha Flex', color: '#9B5DE5' },
  { key: 'MANGA_DISCUSSION', label: 'Manga / LN', color: '#00BBF9' },
  { key: 'FANART', label: 'Fanart', color: '#F15BB5' },
  { key: 'GENERAL', label: 'Thảo luận', color: '#52B788' },
];

export type MediaType = 'ANIME' | 'MANGA' | 'LIGHT_NOVEL';

export type TrackerStatus = 'IN_PROGRESS' | 'COMPLETED' | 'PLAN_TO' | 'DROPPED';

export const TRACKER_STATUS_OPTIONS: {
  key: TrackerStatus;
  label: string;
  color: string;
}[] = [
  { key: 'IN_PROGRESS', label: 'Đang xem/đọc', color: '#FF8FAB' },
  { key: 'COMPLETED', label: 'Đã hoàn thành', color: '#52B788' },
  { key: 'PLAN_TO', label: 'Dự định', color: '#7B61FF' },
  { key: 'DROPPED', label: 'Tạm dừng', color: '#E63946' },
];

export const MEDIA_TYPE_LABELS: Record<MediaType, string> = {
  ANIME: 'Anime',
  MANGA: 'Manga',
  LIGHT_NOVEL: 'Light Novel',
};

export const POST_CATEGORY_MAP: Record<PostCategory, { label: string; color: string }> = {
  ANIME_REVIEW: { label: 'Review Anime', color: '#FF7096' },
  GACHA_FLEX: { label: 'Gacha Flex', color: '#9B5DE5' },
  MANGA_DISCUSSION: { label: 'Manga / LN', color: '#00BBF9' },
  FANART: { label: 'Fanart', color: '#F15BB5' },
  GENERAL: { label: 'Thảo luận', color: '#52B788' },
};
