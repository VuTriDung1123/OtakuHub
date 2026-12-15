import { prisma } from '../../config/database.js';
import { AppError } from '../../utils/errors.js';
import { gachaDatasetSchema } from './gacha.schema.js';

export async function listGames() {
  const games = await prisma.game.findMany({
    orderBy: { id: 'asc' },
    include: {
      _count: {
        select: { characters: true },
      },
    },
  });

  return games.map(game => ({
    id: game.id,
    slug: game.slug,
    name: game.name,
    logoUrl: game.logoUrl,
    accentColor: game.accentColor,
    description: game.description,
    charactersCount: game._count.characters,
  }));
}

export async function listGameCharacters(slug, filters = {}) {
  const game = await prisma.game.findUnique({
    where: { slug },
  });

  if (!game) {
    throw new AppError(404, 'Không tìm thấy tựa game này', 'GAME_NOT_FOUND');
  }

  const where = {
    gameId: game.id,
    ...(filters.search
      ? { name: { contains: filters.search, mode: 'insensitive' } }
      : {}),
    ...(filters.element
      ? { element: { equals: filters.element, mode: 'insensitive' } }
      : {}),
    ...(filters.rarity ? { rarity: filters.rarity } : {}),
    ...(filters.weaponType
      ? { weaponType: { equals: filters.weaponType, mode: 'insensitive' } }
      : {}),
    ...(filters.role
      ? { role: { equals: filters.role, mode: 'insensitive' } }
      : {}),
  };

  const [characters, allForFacets] = await Promise.all([
    prisma.character.findMany({
      where,
      orderBy: [{ rarity: 'desc' }, { name: 'asc' }],
    }),
    prisma.character.findMany({
      where: { gameId: game.id },
      select: { element: true, rarity: true, weaponType: true, role: true },
    }),
  ]);

  const facets = {
    elements: [...new Set(allForFacets.map(c => c.element))].sort(),
    rarities: [...new Set(allForFacets.map(c => c.rarity))].sort((a, b) => b - a),
    weaponTypes: [...new Set(allForFacets.map(c => c.weaponType))].sort(),
    roles: [...new Set(allForFacets.map(c => c.role))].sort(),
  };

  return { game, characters, facets };
}

export async function getCharacterDetail(characterId) {
  const character = await prisma.character.findUnique({
    where: { id: characterId },
    include: {
      game: true,
      stats: true,
    },
  });

  if (!character) {
    throw new AppError(404, 'Không tìm thấy nhân vật', 'CHARACTER_NOT_FOUND');
  }

  return character;
}

/**
 * Validated idempotent upsert used by both seed-gacha.js and sync-gacha.js (SRS FR-WIKI-04)
 */
export async function syncGachaDataset(rawDataset) {
  const validatedGames = gachaDatasetSchema.parse(rawDataset);
  let gamesUpserted = 0;
  let charactersUpserted = 0;

  for (const gameData of validatedGames) {
    const game = await prisma.game.upsert({
      where: { slug: gameData.slug },
      create: {
        slug: gameData.slug,
        name: gameData.name,
        logoUrl: gameData.logoUrl,
        accentColor: gameData.accentColor,
        description: gameData.description,
      },
      update: {
        name: gameData.name,
        logoUrl: gameData.logoUrl,
        accentColor: gameData.accentColor,
        description: gameData.description,
      },
    });
    gamesUpserted += 1;

    for (const charData of gameData.characters) {
      const character = await prisma.character.upsert({
        where: {
          gameId_name: {
            gameId: game.id,
            name: charData.name,
          },
        },
        create: {
          gameId: game.id,
          name: charData.name,
          rarity: charData.rarity,
          element: charData.element,
          weaponType: charData.weaponType,
          role: charData.role,
          avatarUrl: charData.avatarUrl,
          splashArtUrl: charData.splashArtUrl,
          lore: charData.lore,
        },
        update: {
          rarity: charData.rarity,
          element: charData.element,
          weaponType: charData.weaponType,
          role: charData.role,
          avatarUrl: charData.avatarUrl,
          splashArtUrl: charData.splashArtUrl,
          lore: charData.lore,
        },
      });

      await prisma.characterStat.upsert({
        where: { characterId: character.id },
        create: {
          characterId: character.id,
          baseHp: charData.stats.baseHp,
          baseAtk: charData.stats.baseAtk,
          baseDef: charData.stats.baseDef,
          extraStats: charData.stats.extraStats,
          skills: charData.stats.skills,
        },
        update: {
          baseHp: charData.stats.baseHp,
          baseAtk: charData.stats.baseAtk,
          baseDef: charData.stats.baseDef,
          extraStats: charData.stats.extraStats,
          skills: charData.stats.skills,
        },
      });

      charactersUpserted += 1;
    }
  }

  return { gamesUpserted, charactersUpserted };
}
