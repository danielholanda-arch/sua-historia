export const ROUTES = {
  login: '/login',
  home: '/',
  studio: '/studio',
  studioEdit: '/studio/:storyId',
  play: '/play/:sessionId',
  profile: '/profile',
} as const;

export type RouteName = keyof typeof ROUTES;

// Parâmetros de cada rota. Rotas sem parâmetros usam `undefined`.
export type RouteParams = {
  login: undefined;
  home: undefined;
  studio: undefined;
  studioEdit: { storyId: string };
  play: { sessionId: string };
  profile: undefined;
};
