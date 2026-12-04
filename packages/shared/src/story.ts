export type StoryInevitability = 'inevitable' | 'preventable' | 'optional';
export type EventDiscoveryMode = 'formal' | 'contextual' | 'rumor' | 'hidden';
export type EventImportance = 'core' | 'secondary' | 'flavor';

export interface IStoryRule {
  id: string;
  label: string;
  description: string;
  editable?: boolean;
}

export interface IStoryCharacter {
  id: string;
  name: string;
  role: string;
  motivation: string;
  initialLocationId: string;
  isAlive: boolean;
}

export interface IStoryLocation {
  id: string;
  name: string;
  region: string;
  description: string;
}

export interface IStoryAct {
  number: number;
  roman: string;
  title: string;
  summary: string;
}

export interface IStoryEvent {
  id: string;
  title: string;
  kind: 'world_event' | 'political_plot' | 'personal_arc';
  importance: EventImportance;
  inevitability: StoryInevitability;
  triggerMinWorldDay: number;
  regions: string[];
  discoveryMode: EventDiscoveryMode;
  summary: string;
}

export interface IStoryStat {
  id: string;
  name: string;
  initialValue: number;
  minValue: number;
  maxValue: number;
  description: string;
}

export interface IStoryKeywordEntry {
  id: string;
  title: string;
  keywords: string[];
  content: string;
}

export interface IStoryCommand {
  id: string;
  command: string;
  description: string;
  prompt: string;
}

export interface IStoryBlueprint {
  genre: string;
  tone: string;
  openingHook: string;
  globalCrisis: string;
  politicalPlot: string;
  rules: IStoryRule[];
  characters: IStoryCharacter[];
  locations: IStoryLocation[];
  acts: IStoryAct[];
  events: IStoryEvent[];
  stats?: IStoryStat[];
  keywordBook?: IStoryKeywordEntry[];
  commands?: IStoryCommand[];
}

export type StoryStatus = 'draft' | 'published';

export interface IStory {
  id: string;
  title: string;
  subtitle: string;
  coverImage?: string;
  authorId?: string;
  authorName: string;
  premisePrompt: string;
  status: StoryStatus;
  version: number;
  estimatedMinutes: number;
  tags: string[];
  blueprint: IStoryBlueprint;
  updatedAt: string;
}

export interface ICreateStoryInput {
  title: string;
  subtitle: string;
  coverImage?: string;
  premisePrompt: string;
  tags: string[];
  blueprint: IStoryBlueprint;
}
