import { MediaType, PostCategory } from '../utils/constants';

export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
};

export type FeedStackParamList = {
  FeedList: undefined;
  CreatePost: {
    editPost?: {
      id: string;
      content: string;
      category: PostCategory;
      imageUrls: string[];
    };
  } | undefined;
  PostDetail: { postId: string };
  UserProfile: { userId: string };
};

export type ExploreStackParamList = {
  ExploreHome: undefined;
  AnimeSearch: { initialType?: MediaType } | undefined;
  AnimeDetail: {
    malId: number;
    mediaType: MediaType;
    title?: string;
    coverUrl?: string;
  };
  ReadingLog: undefined;
};

export type WikiStackParamList = {
  GameSelect: undefined;
  CharacterList: {
    gameSlug: string;
    gameName: string;
    accentColor: string;
  };
  CharacterDetail: {
    characterId: number;
    characterName?: string;
    accentColor?: string;
  };
};

export type ChatStackParamList = {
  ChatList: undefined;
  ChatRoom: {
    conversationId: string;
    title: string;
    isGroup: boolean;
    peerUserId?: string;
  };
  CreateGroup: undefined;
};

export type ProfileStackParamList = {
  ProfileHome: { userId?: string } | undefined;
  EditProfile: undefined;
  Settings: undefined;
  PostDetail: { postId: string };
  ReadingLog: undefined;
};

export type MainTabParamList = {
  FeedTab: undefined;
  ExploreTab: undefined;
  WikiTab: undefined;
  ChatTab: undefined;
  ProfileTab: undefined;
};
