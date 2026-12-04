import type { IGameSession, IStory, IUserProfile } from '@storyforge/shared';

export const SEED_PROFILE: IUserProfile = {
  id: 'user-local-1',
  displayName: 'Daniel Holanda',
  handle: '@daniel',
  bio: 'Criador de mundos persistentes e narrativas com consequências reais.',
  favoriteGenre: 'Fantasia medieval',
  characters: [],
  preferences: {
    narrativeDensity: 'balanced',
    responseTokens: 800,
    showSuggestedActions: true,
    showEngineEvents: false,
  },
};

export const SEED_STORIES: IStory[] = [];

export const SEED_SESSIONS: IGameSession[] = [];
