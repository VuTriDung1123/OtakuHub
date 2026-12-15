import { z } from 'zod';

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Tên hiển thị phải từ 3 đến 30 ký tự')
    .max(30, 'Tên hiển thị phải từ 3 đến 30 ký tự')
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      'Tên hiển thị chỉ được chứa chữ cái, số, dấu gạch dưới, gạch ngang hoặc dấu chấm',
    ),
  email: z.string().trim().email('Email không hợp lệ').max(255),
  password: z
    .string()
    .min(8, 'Mật khẩu tối thiểu 8 ký tự')
    .max(72, 'Mật khẩu tối đa 72 ký tự')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Mật khẩu phải gồm cả chữ và số'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu').max(72),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token không hợp lệ'),
});

export const logoutSchema = z.object({
  refreshToken: z.string().min(10).optional(),
  allDevices: z.boolean().optional().default(false),
});
