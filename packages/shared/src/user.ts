export type ResponseTokenTier = 800 | 1200 | 2400 | 4000;

export interface IUserPreferences {
  narrativeDensity: 'concise' | 'balanced' | 'detailed';
  responseTokens?: ResponseTokenTier;
  showSuggestedActions: boolean;
  showEngineEvents: boolean;
  showNpcThoughts?: boolean;
}

export interface IPlayerCharacter {
  id: string;
  name: string;
  role: string;
  details: string;
  bio: string;
}

export interface IAuthUser {
  id: string;
  login: string;
  displayName: string;
}

export interface ILoginInput {
  login: string;
  password: string;
}

export interface ILoginResponse {
  token: string;
  user: IAuthUser;
}

export interface IUserProfile {
  id: string;
  displayName: string;
  handle: string;
  bio: string;
  favoriteGenre: string;
  activeCharacterId?: string;
  characters: IPlayerCharacter[];
  preferences: IUserPreferences;
  hasGeminiApiKey?: boolean;
  geminiApiKeyMasked?: string;
  /** Campo write-only ao salvar perfil (nunca retornado em texto puro pela API). */
  geminiApiKey?: string;
}
