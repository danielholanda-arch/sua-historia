// Design tokens alinhados ao visual do OOC-Studio LNX (ooc/ui.py + preview.png)
export const breakpoints = {
  mobile: 560,
  tablet: 820,
  laptop: 1100,
  desktop: 1280,
} as const;

const media = {
  mobile: `@media (max-width: ${breakpoints.mobile}px)`,
  tablet: `@media (max-width: ${breakpoints.tablet}px)`,
  laptop: `@media (max-width: ${breakpoints.laptop}px)`,
  desktop: `@media (min-width: ${breakpoints.desktop}px)`,
} as const;

const MONO_STACK =
  "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

export const theme = {
  colors: {
    background: '#0e1014',
    sidebar: '#12141a',
    panel: '#12141a',
    panel2: '#14171f',
    panel3: '#151821',
    inputBg: '#0f1116',
    line: '#262b38',
    border: '#2a3040',
    borderStrong: '#3a4157',
    inputBorder: '#2f3547',
    keyBg: '#232838',
    text: '#dfe3ee',
    textSoft: '#a9b0c4',
    muted: '#7a8093',
    subtle: '#6f7691',
    primary: '#8b7bd8',
    primaryLight: '#b9a6ff',
    primaryContrast: '#0e1014',
    label: '#9a8fe0',
    secondary: '#151821',
    secondaryHover: '#232838',
    teal: '#7fe0c8',
    purple: '#b9a6ff',
    gold: '#ffd479',
    goldLine: '#4a3f22',
    red: '#ff8087',
    cyan: '#7fe0c8',
    green: '#7fe0c8',
    overlay: '#000000a6',
  },
  fonts: {
    body: MONO_STACK,
    heading: MONO_STACK,
    mono: MONO_STACK,
  },
  fontSizes: {
    xs: 11,
    sm: 12,
    md: 13,
    base: 14,
    lg: 16,
    xl: 20,
    xxl: 32,
  },
  fontWeights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    heavy: 700,
  },
  spacing: {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 28,
    xxl: 44,
  },
  radii: {
    sm: 4,
    md: 6,
    lg: 6,
    xl: 8,
    pill: 4,
  },
  shadows: {
    card: '0 16px 48px rgba(0, 0, 0, 0.55)',
    drawer: '16px 0 48px rgba(0, 0, 0, 0.6)',
    composer: '0 4px 18px rgba(0, 0, 0, 0.35)',
  },
  transitions: {
    fast: '0.15s ease',
  },
  layout: {
    sidebarWidth: 248,
    containerMaxWidth: 1280,
  },
  breakpoints,
  media,
} as const;

export type ThemeType = typeof theme;
