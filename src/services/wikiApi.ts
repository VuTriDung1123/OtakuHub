import { axiosClient } from './axiosClient';

export interface GachaGame {
  id: number;
  slug: string;
  name: string;
  logoUrl: string;
  accentColor: string;
  description: string;
  charactersCount?: number;
}

export interface GachaSkill {
  type: string;
  name: string;
  description: string;
}

export interface GachaCharacterStats {
  id: number;
  characterId: number;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  extraStats: Record<string, string | number>;
  skills: GachaSkill[];
}

export interface GachaCharacter {
  id: number;
  gameId: number;
  name: string;
  rarity: number;
  element: string;
  weaponType: string;
  role: string;
  avatarUrl: string;
  splashArtUrl: string;
  lore: string;
}

export interface GachaCharacterDetail extends GachaCharacter {
  game: GachaGame;
  stats: GachaCharacterStats | null;
}

export interface CharacterFacets {
  elements: string[];
  rarities: number[];
  weaponTypes: string[];
  roles: string[];
}

export const wikiApi = {
  async listGames(): Promise<GachaGame[]> {
    const { data } = await axiosClient.get<{ games: GachaGame[] }>(
      '/wiki/games',
    );
    return data.games;
  },

  async listCharacters(
    slug: string,
    filters?: {
      search?: string;
      element?: string;
      rarity?: number;
      weaponType?: string;
      role?: string;
    },
  ): Promise<{
    game: GachaGame;
    characters: GachaCharacter[];
    facets: CharacterFacets;
  }> {
    const { data } = await axiosClient.get<{
      game: GachaGame;
      characters: GachaCharacter[];
      facets: CharacterFacets;
    }>(`/wiki/games/${slug}/characters`, { params: filters });
    return data;
  },

  async getCharacterDetail(id: number): Promise<GachaCharacterDetail> {
    const { data } = await axiosClient.get<{ character: GachaCharacterDetail }>(
      `/wiki/characters/${id}`,
    );
    return data.character;
  },
};
