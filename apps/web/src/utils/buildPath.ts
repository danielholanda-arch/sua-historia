import { ROUTES, type RouteName, type RouteParams } from '@/routes/types';

type BuildPathArgs<T extends RouteName> = RouteParams[T] extends undefined
  ? [name: T]
  : [name: T, params: RouteParams[T]];

export function buildPath<T extends RouteName>(...args: BuildPathArgs<T>): string {
  const [name, params] = args as [T, Record<string, string> | undefined];
  const pattern: string = ROUTES[name];
  if (!params) return pattern;
  return Object.entries(params).reduce(
    (path, [key, value]) => path.replace(`:${key}`, encodeURIComponent(value)),
    pattern,
  );
}
