import {
  commentSchema,
  createPostSchema,
  loginSchema,
  registerSchema,
} from '../src/utils/validators';

describe('OtakuHub Frontend Zod Validators', () => {
  test('loginSchema validates email & minimum 8-char password', () => {
    expect(
      loginSchema.safeParse({ email: 'senpai@otakuhub.vn', password: 'Password1' })
        .success,
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: 'bad-email', password: '123' }).success,
    ).toBe(false);
  });

  test('registerSchema enforces username charset and letter+number password', () => {
    expect(
      registerSchema.safeParse({
        username: 'sakura_01',
        email: 'sakura@otakuhub.vn',
        password: 'Password123',
      }).success,
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        username: 'bad name!',
        email: 'sakura@otakuhub.vn',
        password: 'onlyletters',
      }).success,
    ).toBe(false);
  });

  test('createPostSchema enforces max 4 images and non-empty content', () => {
    expect(
      createPostSchema.safeParse({
        content: 'Pull Acheron E2S1 rồi!',
        category: 'GACHA_FLEX',
        imageUrls: ['https://res.cloudinary.com/dfhzav3gf/image/upload/1.webp'],
      }).success,
    ).toBe(true);

    expect(
      createPostSchema.safeParse({
        content: 'Too many photos',
        category: 'FANART',
        imageUrls: [
          'https://example.com/1.png',
          'https://example.com/2.png',
          'https://example.com/3.png',
          'https://example.com/4.png',
          'https://example.com/5.png',
        ],
      }).success,
    ).toBe(false);
  });

  test('commentSchema rejects blank comments', () => {
    expect(commentSchema.safeParse({ content: '   ' }).success).toBe(false);
    expect(commentSchema.safeParse({ content: 'Hay quá!' }).success).toBe(true);
  });
});
