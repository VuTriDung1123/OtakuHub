import { z } from 'zod';

const categoryEnum = z.enum([
  'ANIME_REVIEW',
  'GACHA_FLEX',
  'MANGA_DISCUSSION',
  'FANART',
  'GENERAL',
]);

const safeImageUrl = z
  .string()
  .trim()
  .url('URL ảnh không hợp lệ')
  .refine(
    url => url.startsWith('https://') || url.startsWith('http://'),
    'URL ảnh phải sử dụng http hoặc https',
  );

export const listPostsQuerySchema = z.object({
  category: categoryEnum.optional(),
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(30).default(15),
});

export const postIdParamsSchema = z.object({
  id: z.string().uuid('ID bài viết không hợp lệ'),
});

export const commentIdParamsSchema = z.object({
  id: z.string().uuid('ID bình luận không hợp lệ'),
});

export const createPostSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Nội dung bài viết không được để trống')
    .max(3000, 'Nội dung bài viết tối đa 3000 ký tự'),
  category: categoryEnum.default('GENERAL'),
  imageUrls: z
    .array(safeImageUrl)
    .max(4, 'Mỗi bài viết chỉ đính kèm tối đa 4 hình ảnh')
    .default([]),
});

export const updatePostSchema = z
  .object({
    content: z
      .string()
      .trim()
      .min(1, 'Nội dung bài viết không được để trống')
      .max(3000, 'Nội dung bài viết tối đa 3000 ký tự')
      .optional(),
    category: categoryEnum.optional(),
    imageUrls: z
      .array(safeImageUrl)
      .max(4, 'Mỗi bài viết chỉ đính kèm tối đa 4 hình ảnh')
      .optional(),
  })
  .refine(
    data =>
      data.content !== undefined ||
      data.category !== undefined ||
      data.imageUrls !== undefined,
    'Cần cung cấp ít nhất một trường để cập nhật',
  );

export const listCommentsQuerySchema = z.object({
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const createCommentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Nội dung bình luận không được để trống')
    .max(1000, 'Bình luận tối đa 1000 ký tự'),
});
