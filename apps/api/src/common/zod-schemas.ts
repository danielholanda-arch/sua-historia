import { z } from 'zod';

const MAX_COVER_IMAGE_CHARS = 7_000_000;
const VALID_COVER_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export const CoverImageSchema = z
  .string()
  .max(MAX_COVER_IMAGE_CHARS, 'Imagem de capa excede o tamanho permitido.')
  .refine(
    (value) => value === '' || VALID_COVER_IMAGE_RE.test(value),
    'Imagem de capa deve ser uma Data URL válida (PNG, JPG, WebP ou GIF).',
  );

export const StoryRuleSchema = z.object({
  id: z.string(),
  label: z.string().min(1),
  description: z.string().default(''),
  editable: z.boolean().optional(),
});

export const StoryCharacterSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string().default(''),
  motivation: z.string().default(''),
  initialLocationId: z.string().default(''),
  isAlive: z.boolean().default(true),
});

export const StoryLocationSchema = z.object({
  id: z.string(),
  name: z.string(),
  region: z.string().default(''),
  description: z.string().default(''),
});

export const StoryActSchema = z.object({
  number: z.number().int().positive(),
  roman: z.string(),
  title: z.string().default(''),
  summary: z.string().default(''),
});

export const StoryEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.enum(['world_event', 'political_plot', 'personal_arc']),
  importance: z.enum(['core', 'secondary', 'flavor']),
  inevitability: z.enum(['inevitable', 'preventable', 'optional']),
  triggerMinWorldDay: z.number().int().min(0),
  regions: z.array(z.string()),
  discoveryMode: z.enum(['formal', 'contextual', 'rumor', 'hidden']),
  summary: z.string().default(''),
});

export const StoryStatSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  initialValue: z.number().default(50),
  minValue: z.number().default(0),
  maxValue: z.number().default(100),
  description: z.string().default(''),
});

export const StoryKeywordEntrySchema = z.object({
  id: z.string(),
  title: z.string().default(''),
  keywords: z.array(z.string()).default([]),
  content: z.string().default(''),
});

export const StoryCommandSchema = z.object({
  id: z.string(),
  command: z.string().min(1),
  description: z.string().default(''),
  prompt: z.string().default(''),
});

export const StoryBlueprintSchema = z.object({
  genre: z.string().default(''),
  tone: z.string().default(''),
  openingHook: z.string().default(''),
  globalCrisis: z.string().default(''),
  politicalPlot: z.string().default(''),
  rules: z.array(StoryRuleSchema),
  characters: z.array(StoryCharacterSchema),
  locations: z.array(StoryLocationSchema),
  acts: z.array(StoryActSchema),
  events: z.array(StoryEventSchema),
  stats: z.array(StoryStatSchema).optional().default([]),
  keywordBook: z.array(StoryKeywordEntrySchema).optional().default([]),
  commands: z.array(StoryCommandSchema).optional().default([]),
});

export const GenerateStorySchema = z.object({
  premisePrompt: z.string().min(10, 'Descreva a ideia da história com pelo menos 10 caracteres.'),
});

export const CreateStorySchema = z.object({
  title: z.string().min(1, 'Informe o título da história.'),
  subtitle: z.string().default(''),
  coverImage: CoverImageSchema.optional(),
  premisePrompt: z.string().default(''),
  tags: z.array(z.string()).default([]),
  blueprint: StoryBlueprintSchema,
});

export const ResponseTokenTierSchema = z.union([
  z.literal(800),
  z.literal(1200),
  z.literal(2400),
  z.literal(4000),
]);

export const PlayerCharacterSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Informe o nome do personagem.'),
  role: z.string().default('Protagonista'),
  details: z.string().default(''),
  bio: z.string().default(''),
});

export const UserPreferencesSchema = z.object({
  narrativeDensity: z.enum(['concise', 'balanced', 'detailed']).default('balanced'),
  responseTokens: ResponseTokenTierSchema.optional(),
  showSuggestedActions: z.boolean().default(true),
  showEngineEvents: z.boolean().default(false),
  showNpcThoughts: z.boolean().optional(),
});

export const UserProfileSchema = z.object({
  id: z.string().min(1).optional(),
  displayName: z.string().min(1, 'Informe seu nome de exibição.').max(100),
  handle: z.string().max(60).default('@jogador'),
  bio: z.string().max(1000).default(''),
  favoriteGenre: z.string().max(100).default('Fantasia medieval'),
  activeCharacterId: z.string().optional(),
  characters: z.array(PlayerCharacterSchema).default([]),
  preferences: UserPreferencesSchema,
  geminiApiKey: z.string().max(300).optional(),
});

export const CreateSessionSchema = z.object({
  storyId: z.string().min(1),
  protagonistName: z.string().min(1).optional(),
  protagonistRole: z.string().min(1).optional(),
  protagonistBio: z.string().optional(),
  responseTokens: ResponseTokenTierSchema.optional(),
});

export const SendActionSchema = z.object({
  actionText: z.string().min(1, 'Escreva uma ação antes de enviar.'),
  idempotencyKey: z.string().min(1),
  responseTokens: ResponseTokenTierSchema.optional(),
});

export const CharacterUpdateSchema = z.object({
  characterName: z.string().min(1),
  trustDelta: z.number().int().min(-50).max(50).default(0),
  status: z.enum(['healthy', 'injured', 'dead', 'missing']).optional(),
  role: z.string().optional(),
  mood: z.string().optional(),
  internalThought: z.string().optional(),
  locationName: z.string().optional(),
  newKnownFacts: z.array(z.string()).optional(),
});

function normalizeCharacterUpdates(raw: unknown) {
  if (!Array.isArray(raw)) return undefined;
  const validStatuses = new Set(['healthy', 'injured', 'dead', 'missing']);
  const normalized = raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const rawName = obj.characterName ?? obj.name ?? obj.character;
      if (typeof rawName !== 'string' || !rawName.trim()) return null;

      const rawTrust = obj.trustDelta;
      const trustDelta =
        typeof rawTrust === 'number' && !Number.isNaN(rawTrust)
          ? Math.max(-50, Math.min(50, Math.round(rawTrust)))
          : 0;

      const rawStatus = typeof obj.status === 'string' ? obj.status.toLowerCase().trim() : undefined;
      const status =
        rawStatus && validStatuses.has(rawStatus)
          ? (rawStatus as 'healthy' | 'injured' | 'dead' | 'missing')
          : undefined;

      const rawRole = obj.role;
      const rawMood = obj.mood;
      const rawThought = obj.internalThought ?? obj.thought;
      const rawLoc = obj.locationName ?? obj.location;
      const rawFacts = obj.newKnownFacts ?? obj.knownFacts;
      const newKnownFacts = Array.isArray(rawFacts)
        ? rawFacts.filter((f): f is string => typeof f === 'string' && Boolean(f.trim())).map((f) => f.trim())
        : undefined;

      return {
        characterName: rawName.trim(),
        trustDelta,
        status,
        role: typeof rawRole === 'string' && rawRole.trim() ? rawRole.trim() : undefined,
        mood: typeof rawMood === 'string' && rawMood.trim() ? rawMood.trim() : undefined,
        internalThought:
          typeof rawThought === 'string' && rawThought.trim() ? rawThought.trim() : undefined,
        locationName: typeof rawLoc === 'string' && rawLoc.trim() ? rawLoc.trim() : undefined,
        newKnownFacts: newKnownFacts && newKnownFacts.length > 0 ? newKnownFacts : undefined,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return normalized.length > 0 ? normalized : undefined;
}

export const StatChangeSchema = z.object({
  statName: z.string().min(1),
  delta: z.number().int().min(-100).max(100),
});

function normalizeStatChanges(raw: unknown) {
  if (!Array.isArray(raw)) return undefined;
  const normalized = raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const rawName = obj.statName ?? obj.name ?? obj.stat;
      if (typeof rawName !== 'string' || !rawName.trim()) return null;
      const rawDelta = obj.delta;
      if (typeof rawDelta !== 'number' || Number.isNaN(rawDelta)) return null;
      return {
        statName: rawName.trim(),
        delta: Math.max(-100, Math.min(100, Math.round(rawDelta))),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
  return normalized.length > 0 ? normalized : undefined;
}

export const WorldImpactSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  scope: z.enum(['local', 'regional', 'global']).default('regional'),
  originRegion: z.string().optional(),
  targetRegions: z.array(z.string()).default([]),
  travelDays: z.number().int().min(0).max(30).default(2),
  consequenceSummary: z.string().optional(),
  newRulerName: z.string().optional(),
  newRulerRole: z.string().optional(),
});

function normalizeWorldImpacts(raw: unknown) {
  if (!Array.isArray(raw)) return undefined;
  const validScopes = new Set(['local', 'regional', 'global']);
  const normalized = raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      if (typeof obj.title !== 'string' || !obj.title.trim()) return null;
      if (typeof obj.description !== 'string' || !obj.description.trim()) return null;
      const rawScope = typeof obj.scope === 'string' ? obj.scope.toLowerCase().trim() : 'regional';
      const scope = validScopes.has(rawScope)
        ? (rawScope as 'local' | 'regional' | 'global')
        : 'regional';
      const targetRegions = Array.isArray(obj.targetRegions)
        ? obj.targetRegions
            .filter((r): r is string => typeof r === 'string' && Boolean(r.trim()))
            .map((r) => r.trim())
        : [];
      const travelDays =
        typeof obj.travelDays === 'number' && !Number.isNaN(obj.travelDays)
          ? Math.max(0, Math.min(30, Math.round(obj.travelDays)))
          : 2;
      return {
        title: obj.title.trim(),
        description: obj.description.trim(),
        scope,
        originRegion:
          typeof obj.originRegion === 'string' && obj.originRegion.trim()
            ? obj.originRegion.trim()
            : undefined,
        targetRegions,
        travelDays,
        consequenceSummary:
          typeof obj.consequenceSummary === 'string' && obj.consequenceSummary.trim()
            ? obj.consequenceSummary.trim()
            : undefined,
        newRulerName:
          typeof obj.newRulerName === 'string' && obj.newRulerName.trim()
            ? obj.newRulerName.trim()
            : undefined,
        newRulerRole:
          typeof obj.newRulerRole === 'string' && obj.newRulerRole.trim()
            ? obj.newRulerRole.trim()
            : undefined,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
  return normalized.length > 0 ? normalized : undefined;
}

export const NewCharacterSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  motivation: z.string().default(''),
  locationName: z.string().optional(),
  homeRegion: z.string().optional(),
  mood: z.string().optional(),
  trustLevel: z.number().int().min(-100).max(100).default(0),
});

function normalizeNewCharacters(raw: unknown) {
  if (!Array.isArray(raw)) return undefined;
  const normalized = raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      if (typeof obj.name !== 'string' || !obj.name.trim()) return null;
      const role = typeof obj.role === 'string' && obj.role.trim() ? obj.role.trim() : 'Figura emergente';
      const trustLevel =
        typeof obj.trustLevel === 'number' && !Number.isNaN(obj.trustLevel)
          ? Math.max(-100, Math.min(100, Math.round(obj.trustLevel)))
          : 0;
      return {
        name: obj.name.trim(),
        role,
        motivation: typeof obj.motivation === 'string' ? obj.motivation.trim() : '',
        locationName:
          typeof obj.locationName === 'string' && obj.locationName.trim()
            ? obj.locationName.trim()
            : undefined,
        homeRegion:
          typeof obj.homeRegion === 'string' && obj.homeRegion.trim()
            ? obj.homeRegion.trim()
            : undefined,
        mood: typeof obj.mood === 'string' && obj.mood.trim() ? obj.mood.trim() : undefined,
        trustLevel,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
  return normalized.length > 0 ? normalized : undefined;
}

export const PlotThreadUpdateSchema = z.object({
  title: z.string().min(1),
  status: z.enum(['active', 'resolved', 'abandoned', 'escalated']),
  visibility: z.enum(['known', 'rumor', 'hidden']).optional(),
});

function normalizePlotThreadUpdates(raw: unknown) {
  if (!Array.isArray(raw)) return undefined;
  const validStatuses = new Set(['active', 'resolved', 'abandoned', 'escalated']);
  const validVis = new Set(['known', 'rumor', 'hidden']);
  const normalized = raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      if (typeof obj.title !== 'string' || !obj.title.trim()) return null;
      const status = typeof obj.status === 'string' ? obj.status.toLowerCase().trim() : '';
      if (!validStatuses.has(status)) return null;
      const vis = typeof obj.visibility === 'string' ? obj.visibility.toLowerCase().trim() : undefined;
      return {
        title: obj.title.trim(),
        status: status as 'active' | 'resolved' | 'abandoned' | 'escalated',
        visibility: vis && validVis.has(vis) ? (vis as 'known' | 'rumor' | 'hidden') : undefined,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
  return normalized.length > 0 ? normalized : undefined;
}

export const TurnOutcomeSchema = z.object({
  intent: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() ? v.trim() : 'acao_personalizada'),
    z.string(),
  ),
  resolution: z.preprocess(
    (v) => (typeof v === 'string' ? v.toLowerCase() : 'partial'),
    z.enum(['success', 'partial', 'failure', 'pending']).catch('partial'),
  ),
  narration: z.string().min(1),
  emittedEvents: z.preprocess(
    (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()) : []),
    z.array(z.string()),
  ),
  newFact: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined),
    z.string().optional(),
  ),
  currentLocation: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined),
    z.string().optional(),
  ),
  agendaItems: z.preprocess(
    (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()) : undefined),
    z.array(z.string()).optional(),
  ),
  characterUpdates: z.preprocess(
    normalizeCharacterUpdates,
    z.array(CharacterUpdateSchema).optional(),
  ),
  newCharacters: z.preprocess(normalizeNewCharacters, z.array(NewCharacterSchema).optional()),
  worldImpacts: z.preprocess(normalizeWorldImpacts, z.array(WorldImpactSchema).optional()),
  plotThreadUpdates: z.preprocess(
    normalizePlotThreadUpdates,
    z.array(PlotThreadUpdateSchema).optional(),
  ),
  actAdvance: z.preprocess(
    (v) =>
      typeof v === 'number' && !Number.isNaN(v) && v >= 1 && v <= 10 ? Math.round(v) : undefined,
    z.number().int().min(1).max(10).optional(),
  ),
  sessionCompleted: z.preprocess((v) => (typeof v === 'boolean' ? v : undefined), z.boolean().optional()),
  statChanges: z.preprocess(normalizeStatChanges, z.array(StatChangeSchema).optional()),
  suggestedActions: z.preprocess(
    (v) => {
      const arr = Array.isArray(v)
        ? v.filter((x): x is string => typeof x === 'string' && Boolean(x.trim()))
        : [];
      return arr.length > 0 ? arr.slice(0, 4) : ['Observar a reação ao redor e responder.'];
    },
    z.array(z.string()).min(1).max(4),
  ),
  trustDelta: z.preprocess(
    (v) =>
      typeof v === 'number' && !Number.isNaN(v)
        ? Math.max(-50, Math.min(50, Math.round(v)))
        : undefined,
    z.number().int().min(-50).max(50).optional(),
  ),
  dayAdvance: z.preprocess(
    (v) =>
      typeof v === 'number' && !Number.isNaN(v) ? Math.max(0, Math.min(7, Math.round(v))) : 1,
    z.number().int().min(0).max(7),
  ),
});

export type TurnOutcome = z.infer<typeof TurnOutcomeSchema>;
