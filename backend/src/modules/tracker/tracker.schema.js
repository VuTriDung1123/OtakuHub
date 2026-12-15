import { z } from 'zod';

const mediaTypeEnum = z.enum(['ANIME', 'MANGA', 'LIGHT_NOVEL']);
const trackerStatusEnum = z.enum([
  'IN_PROGRESS',
  'COMPLETED',
  'PLAN_TO',
  'DROPPED',
]);

const optionalImageUrl = z
  .string()
  .trim()
  .url('URL ảnh bìa không hợp lệ')
  .refine(
    url => url.startsWith('https://') || url.startsWith('http://'),
    'URL ảnh bìa phải sử dụng http hoặc https',
  )
  .nullable()
  .optional();

export const listTrackerQuerySchema = z.object({
  mediaType: mediaTypeEnum.optional(),
  status: trackerStatusEnum.optional(),
});

export const trackerIdParamsSchema = z.object({
  id: z.string().uuid('ID mục nhật ký không hợp lệ'),
});

export const createTrackerSchema = z.object({
  malId: z.coerce.number().int().positive('mal_id không hợp lệ'),
  mediaType: mediaTypeEnum,
  title: z.string().trim().min(1, 'Thiếu tiêu đề tác phẩm').max(255),
  coverUrl: optionalImageUrl,
  status: trackerStatusEnum.default('PLAN_TO'),
  progress: z.coerce.number().int().min(0).default(0),
  totalUnits: z.coerce.number().int().positive().nullable().optional(),
  personalScore: z.coerce.number().int().min(1).max(10).nullable().optional(),
  note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự').nullable().optional(),
});

export const updateTrackerSchema = z
  .object({
    status: trackerStatusEnum.optional(),
    progress: z.coerce.number().int().min(0).optional(),
    incrementBy: z.coerce.number().int().min(-10).max(10).optional(),
    totalUnits: z.coerce.number().int().positive().nullable().optional(),
    personalScore: z.coerce.number().int().min(1).max(10).nullable().optional(),
    note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự').nullable().optional(),
  })
  .refine(
    data => Object.values(data).some(val => val !== undefined),
    'Cần cung cấp ít nhất một thông tin để cập nhật',
  );
