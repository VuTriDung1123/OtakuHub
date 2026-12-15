import { z } from 'zod';

const safeHttpUrl = z
  .string()
  .trim()
  .url('URL ảnh không hợp lệ')
  .refine(
    url => url.startsWith('https://') || url.startsWith('http://'),
    'URL ảnh phải dùng http/https',
  );

export const conversationIdParamsSchema = z.object({
  id: z.string().uuid('ID cuộc trò chuyện không hợp lệ'),
});

export const createConversationSchema = z
  .object({
    isGroup: z.boolean().default(false),
    participantId: z.string().uuid('ID người nhận không hợp lệ').optional(),
    name: z.string().trim().min(2, 'Tên nhóm từ 2 đến 80 ký tự').max(80).optional(),
    avatarUrl: safeHttpUrl.nullable().optional(),
    memberIds: z.array(z.string().uuid()).max(50).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.isGroup && !data.participantId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['participantId'],
        message: 'Cần chọn người dùng để bắt đầu trò chuyện 1-1',
      });
    }
    if (data.isGroup) {
      if (!data.name) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['name'],
          message: 'Vui lòng nhập tên phòng chat nhóm',
        });
      }
      if (!data.memberIds || data.memberIds.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['memberIds'],
          message: 'Cần thêm ít nhất 1 thành viên vào nhóm',
        });
      }
    }
  });

export const listMessagesQuerySchema = z.object({
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(25),
});

export const sendMessagePayloadSchema = z
  .object({
    conversationId: z.string().uuid('ID phòng chat không hợp lệ'),
    content: z.string().trim().max(2000, 'Tin nhắn tối đa 2000 ký tự').nullable().optional(),
    imageUrl: safeHttpUrl.nullable().optional(),
  })
  .refine(
    data => Boolean(data.content?.trim() || data.imageUrl),
    'Tin nhắn phải chứa nội dung văn bản hoặc hình ảnh',
  );
