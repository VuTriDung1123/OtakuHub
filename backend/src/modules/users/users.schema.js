import { z } from 'zod';

const safeImageUrlSchema = z
  .string()
  .trim()
  .url('URL ảnh không hợp lệ')
  .refine(
    url => url.startsWith('https://') || url.startsWith('http://'),
    'URL ảnh phải dùng giao thức http/https',
  )
  .nullable();

export const updateProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Tên hiển thị phải từ 3 đến 30 ký tự')
    .max(30, 'Tên hiển thị phải từ 3 đến 30 ký tự')
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      'Tên hiển thị chỉ được chứa chữ cái, số, dấu gạch dưới, gạch ngang hoặc dấu chấm',
    )
    .optional(),
  bio: z.string().trim().max(300, 'Tiểu sử tối đa 300 ký tự').nullable().optional(),
  avatarUrl: safeImageUrlSchema.optional(),
  coverUrl: safeImageUrlSchema.optional(),
  interests: z
    .array(z.string().trim().min(1).max(32))
    .max(12, 'Tối đa 12 thẻ sở thích')
    .optional(),
});

export const searchUsersQuerySchema = z.object({
  q: z.string().trim().min(1, 'Nhập từ khóa tìm kiếm').max(60),
});

export const userIdParamsSchema = z.object({
  id: z.string().uuid('ID người dùng không hợp lệ'),
});
