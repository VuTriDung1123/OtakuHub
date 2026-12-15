import { asyncHandler } from '../../utils/errors.js';
import {
  getCharacterDetail,
  listGameCharacters,
  listGames,
} from './gacha.service.js';

export const listGamesController = asyncHandler(async (_req, res) => {
  const games = await listGames();
  res.setHeader('Cache-Control', 'public, max-age=300');
  return res.status(200).json({ games });
});

export const listGameCharactersController = asyncHandler(async (req, res) => {
  const result = await listGameCharacters(req.params.slug, req.query);
  res.setHeader('Cache-Control', 'public, max-age=180');
  return res.status(200).json(result);
});

export const getCharacterDetailController = asyncHandler(async (req, res) => {
  const character = await getCharacterDetail(req.params.id);
  res.setHeader('Cache-Control', 'public, max-age=300');
  return res.status(200).json({ character });
});
