import { z } from 'zod';

const safeHttpUrl = z
  .string()
  .trim()
  .url()
  .refine(url => url.startsWith('https://') || url.startsWith('http://'));

export const gachaSkillSchema = z.object({
  type: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(1000),
});

export const gachaCharacterSeedSchema = z.object({
  name: z.string().trim().min(1).max(120),
  rarity: z.coerce.number().int().min(1).max(6),
  element: z.string().trim().min(1).max(64),
  weaponType: z.string().trim().min(1).max(64),
  role: z.string().trim().min(1).max(64),
  avatarUrl: safeHttpUrl,
  splashArtUrl: safeHttpUrl,
  lore: z.string().trim().min(1).max(2000),
  stats: z.object({
    baseHp: z.coerce.number().int().nonnegative(),
    baseAtk: z.coerce.number().int().nonnegative(),
    baseDef: z.coerce.number().int().nonnegative(),
    extraStats: z.record(z.string(), z.union([z.string(), z.number()])),
    skills: z.array(gachaSkillSchema).min(1),
  }),
});

export const gachaGameSeedSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(1).max(120),
  logoUrl: safeHttpUrl,
  accentColor: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/),
  description: z.string().trim().min(1).max(1000),
  characters: z.array(gachaCharacterSeedSchema).min(1),
});

export const gachaDatasetSchema = z.array(gachaGameSeedSchema).min(1);

export const gameSlugParamsSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, 'Slug game không hợp lệ'),
});

export const listCharactersQuerySchema = z.object({
  search: z.string().trim().max(80).optional(),
  element: z.string().trim().max(64).optional(),
  rarity: z.coerce.number().int().min(1).max(6).optional(),
  weaponType: z.string().trim().max(64).optional(),
  role: z.string().trim().max(64).optional(),
});

export const characterIdParamsSchema = z.object({
  id: z.coerce.number().int().positive('ID nhân vật không hợp lệ'),
});
