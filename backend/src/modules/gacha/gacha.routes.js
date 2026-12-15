import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import {
  getCharacterDetailController,
  listGameCharactersController,
  listGamesController,
} from './gacha.controller.js';
import {
  characterIdParamsSchema,
  gameSlugParamsSchema,
  listCharactersQuerySchema,
} from './gacha.schema.js';

const router = Router();

// Public read-only Wiki routes per SRS Section 6.1
router.get('/games', listGamesController);
router.get(
  '/games/:slug/characters',
  validate({ params: gameSlugParamsSchema, query: listCharactersQuerySchema }),
  listGameCharactersController,
);
router.get(
  '/characters/:id',
  validate({ params: characterIdParamsSchema }),
  getCharacterDetailController,
);

export default router;
