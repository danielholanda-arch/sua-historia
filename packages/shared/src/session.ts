import type { ResponseTokenTier } from './user.js';

export type TurnResolution = 'success' | 'partial' | 'failure' | 'pending';
export type TurnSpeaker = 'narrator' | 'player' | 'system';
export type WorldImpactScope = 'local' | 'regional' | 'global';
export type RippleStatus = 'in_transit' | 'arrived' | 'resolved';
export type RulerStatus = 'stable' | 'contested' | 'vacant' | 'new_ruler';

export interface ICharacterState {
  characterId: string;
  name: string;
  role: string;
  status: 'healthy' | 'injured' | 'dead' | 'missing';
  trustLevel: number; // -100 a 100
  locationName: string;
  homeRegion?: string;
  mood?: string;
  internalThought?: string;
  knownFacts: string[];
}

export interface IPlotThreadState {
  id: string;
  title: string;
  status: 'active' | 'resolved' | 'abandoned' | 'escalated';
  visibility: 'known' | 'rumor' | 'hidden';
}

export interface IRegionState {
  name: string;
  rulerName?: string;
  rulerRole?: string;
  rulerStatus: RulerStatus;
  stability: number; // 0 a 100
  recentNews: string[];
}

export interface IWorldRipple {
  id: string;
  title: string;
  description: string;
  originRegion: string;
  targetRegions: string[];
  scope: WorldImpactScope;
  createdOnDay: number;
  arrivalDay: number;
  status: RippleStatus;
  consequenceSummary?: string;
  relatedCharacterId?: string;
}

export interface IWorldState {
  worldDay: number;
  currentAct: number;
  currentLocation: string;
  region: string;
  activeCrises: string[];
  upcomingAgenda?: string[];
  canonicalFacts: string[];
  playerKnownFacts: string[];
  regions?: IRegionState[];
  worldRipples?: IWorldRipple[];
}

export interface IGameTurn {
  id: string;
  turnNumber: number;
  speaker: TurnSpeaker;
  text: string;
  intent?: string;
  resolution?: TurnResolution;
  emittedEvents?: string[];
  timestamp: string;
}

export interface IStorySummarySnapshot {
  genre: string;
  tone: string;
  subtitle?: string;
  premisePrompt: string;
  openingHook?: string;
  globalCrisis?: string;
  politicalPlot?: string;
  locations?: Array<{ name: string; region: string; description: string }>;
  rules: Array<{ label: string; description: string } | string>;
  acts: Array<{ roman: string; title: string; summary: string }>;
}

export interface ISessionStat {
  id: string;
  name: string;
  value: number;
  minValue: number;
  maxValue: number;
  description?: string;
}

export interface IGameSession {
  id: string;
  userId?: string;
  storyId: string;
  storyTitle: string;
  storyVersion: number;
  storySummary?: IStorySummarySnapshot;
  protagonistName?: string;
  protagonistRole: string;
  protagonistBio?: string;
  status: 'active' | 'completed';
  turnCount: number;
  worldState: IWorldState;
  characters: ICharacterState[];
  plotThreads: IPlotThreadState[];
  stats?: ISessionStat[];
  commands?: Array<{ command: string; description: string; prompt?: string }>;
  suggestedActions: string[];
  turns: IGameTurn[];
  updatedAt: string;
}

export interface ISendActionInput {
  actionText: string;
  idempotencyKey: string;
  responseTokens?: ResponseTokenTier;
}

export interface ISendActionResponse {
  session: IGameSession;
  newTurn: IGameTurn;
}
