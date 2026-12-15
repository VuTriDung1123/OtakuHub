import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
});

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Tên hiển thị từ 3 đến 30 ký tự')
    .max(30, 'Tên hiển thị từ 3 đến 30 ký tự')
    .regex(/^[a-zA-Z0-9_.-]+$/, 'Chỉ chứa chữ cái, số, dấu gạch dưới hoặc dấu chấm'),
  email: z.string().trim().email('Email không hợp lệ'),
  password: z
    .string()
    .min(8, 'Mật khẩu tối thiểu 8 ký tự')
    .max(72, 'Mật khẩu tối đa 72 ký tự')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Mật khẩu phải gồm cả chữ và số'),
});

export const createPostSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Nội dung bài viết không được để trống')
    .max(3000, 'Nội dung tối đa 3000 ký tự'),
  category: z.enum([
    'ANIME_REVIEW',
    'GACHA_FLEX',
    'MANGA_DISCUSSION',
    'FANART',
    'GENERAL',
  ]),
  imageUrls: z.array(z.string().url()).max(4, 'Tối đa 4 hình ảnh').default([]),
});

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Bình luận không được trống')
    .max(1000, 'Bình luận tối đa 1000 ký tự'),
});

export const editProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Tên hiển thị từ 3 đến 30 ký tự')
    .max(30, 'Tên hiển thị từ 3 đến 30 ký tự')
    .optional(),
  bio: z.string().max(300, 'Tiểu sử tối đa 300 ký tự').optional(),
  interests: z.array(z.string().trim().min(1).max(32)).max(12).optional(),
});
