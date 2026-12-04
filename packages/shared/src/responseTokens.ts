import type { IUserPreferences, ResponseTokenTier } from './user.js';

export interface ITokenBudgetSpec {
  tokens: ResponseTokenTier;
  multiplier: '1x' | '1.5x' | '3x' | '5x';
  avgChars: number;
  minChars: number;
  maxChars: number;
  maxOutputTokens: number;
  timeoutMs: number;
  paragraphsGuide: string;
}

export interface IResponseTokenOption {
  tokens: ResponseTokenTier;
  multiplier: string;
  avgChars: number;
  compactLabel: string;
  fullLabel: string;
}

export const RESPONSE_TOKEN_CONFIG: Record<ResponseTokenTier, ITokenBudgetSpec> = {
  800: {
    tokens: 800,
    multiplier: '1x',
    avgChars: 2400,
    minChars: 2000,
    maxChars: 2800,
    maxOutputTokens: 1800,
    timeoutMs: 35_000,
    paragraphsGuide: '4 a 5 parágrafos completos com 2 a 4 falas intercaladas',
  },
  1200: {
    tokens: 1200,
    multiplier: '1.5x',
    avgChars: 3600,
    minChars: 3100,
    maxChars: 4200,
    maxOutputTokens: 2600,
    timeoutMs: 42_000,
    paragraphsGuide: '6 a 8 parágrafos detalhados com reações físicas e 3 a 5 falas',
  },
  2400: {
    tokens: 2400,
    multiplier: '3x',
    avgChars: 7200,
    minChars: 6200,
    maxChars: 8200,
    maxOutputTokens: 4800,
    timeoutMs: 55_000,
    paragraphsGuide:
      '10 a 13 parágrafos cinematográficos densos com múltiplos diálogos e subtexto psicológico',
  },
  4000: {
    tokens: 4000,
    multiplier: '5x',
    avgChars: 12000,
    minChars: 10500,
    maxChars: 13500,
    maxOutputTokens: 8192,
    timeoutMs: 70_000,
    paragraphsGuide:
      '15 a 20 parágrafos literários extensos, atmosfera imersiva, micro-expressões e trocas profundas entre personagens',
  },
};

export const RESPONSE_TOKEN_OPTIONS: IResponseTokenOption[] = [
  {
    tokens: 800,
    multiplier: '1x',
    avgChars: 2400,
    compactLabel: '1x · 800t (~2,4k)',
    fullLabel: '1x (Padrão) — 800 tokens (média ~2.400 caracteres)',
  },
  {
    tokens: 1200,
    multiplier: '1.5x',
    avgChars: 3600,
    compactLabel: '1.5x · 1,2k (~3,6k)',
    fullLabel: '1,5x — 1.200 tokens (média ~3.600 caracteres)',
  },
  {
    tokens: 2400,
    multiplier: '3x',
    avgChars: 7200,
    compactLabel: '3x · 2,4k (~7,2k)',
    fullLabel: '3x — 2.400 tokens (média ~7.200 caracteres)',
  },
  {
    tokens: 4000,
    multiplier: '5x',
    avgChars: 12000,
    compactLabel: '5x · 4k (~12k)',
    fullLabel: '5x — 4.000 tokens (média ~12.000 caracteres)',
  },
];

export function resolveResponseTokenTier(
  requested?: number,
  preferred?: number,
  legacyDensity?: IUserPreferences['narrativeDensity'],
): ResponseTokenTier {
  const candidate = requested ?? preferred;
  if (candidate === 800 || candidate === 1200 || candidate === 2400 || candidate === 4000) {
    return candidate;
  }
  if (legacyDensity === 'detailed') return 1200;
  return 800;
}
