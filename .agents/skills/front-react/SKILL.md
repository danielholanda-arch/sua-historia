---
name: front-react
description: Enforce React (web, Vite) conventions for TypeScript code in apps/web. Use when creating, editing, reviewing, or planning screens, components, hooks, routes, services, or any file under apps/web/src/.
---

# Front React (Web)

Treat every rule here as mandatory. Stack: **React + TypeScript + Vite + React Router + styled-components + Vitest + Testing Library**. The app must be **responsive** (mobile first).

Visual and product reference: `docs/projeto_motor_historias_interativas.html`.

## Folder Structure

```text
apps/web/src/
  @types/       global typings (styled.d.ts, env, etc.)
  assets/       images, fonts, icons
  components/   reusable UI (e.g. buttonGlobal)
  constants/    fixed values (theme tokens, breakpoints, routes)
  hooks/        custom hooks (useXxx)
  providers/    global context (theme, auth, ...)
  routes/       React Router config
  services/     API and integrations
  utils/        pure functions
  view/
    screenName/
      index.tsx
      style.ts
      __tests__/index.test.tsx
```

No folders outside this structure. Every screen goes in `src/view/<screenName>/`.

## Naming

| Artifact | Convention | Example |
|---|---|---|
| Component | camelCase + Global (folder), PascalCase export | folder `buttonGlobal`, export `ButtonGlobal` |
| Component folder | same as component | `src/components/buttonGlobal/` |
| Screen folder | camelCase + Screen | `src/view/homeScreen/` |
| Hook | `use` prefix | `useAuth`, `useCart` |
| Service | `Service` suffix | `authService` |
| Interface | `I` prefix | `IButtonProps` |
| Test | source name + `.test` | `index.test.tsx` |

## Before Implementing

1. Identify files to create or modify.
2. Search `src/components` for reusable components — reuse before creating.
3. For 3+ file changes, state the plan briefly before editing.

## Component Rules

Structure — `index.tsx` (JSX only) · `style.ts` (styled-components only) · `types.ts` (interfaces) · `__tests__/index.test.tsx`

Extend, don't duplicate:
```ts
const SecondaryButton = styled(ButtonGlobal)`
  background-color: ${({ theme }) => theme.colors.secondary};
`;
```

Components are UI-only. Business logic → `hooks/`, API calls → `services/`, helpers → `utils/`.

## Hook Rules

```ts
// src/hooks/useAuth.ts
export function useAuth() {
  const [user, setUser] = useState<IUser | null>(null);
  const signIn = useCallback(async (creds: ICredentials) => { /* ... */ }, []);
  return { user, signIn };
}
```

Test at `src/hooks/__tests__/useXxx.test.ts`.

## Navigation (React Router)

```text
src/routes/
  index.tsx       root router (createBrowserRouter + RouterProvider)
  types.ts        ROUTES map + RouteParams typing
```

Always use the typed route map — never hardcode path strings:
```ts
// routes/types.ts
export const ROUTES = {
  home: '/',
  story: '/stories/:storyId',
} as const;

export type RouteParams = {
  story: { storyId: string };
};

// usage
navigate(buildPath('story', { storyId }));
```

No untyped `navigate('/some/path')`. No navigation logic inside components — expose callbacks from hooks/screens.

## Styling & Responsiveness

Use styled-components + theme tokens. Never hardcode values when a token exists.
```ts
// ❌ margin-top: 10px;  color: red;  @media (max-width: 820px)
// ✅
margin-top: ${({ theme }) => theme.spacing.md}px;
color: ${({ theme }) => theme.colors.primary};
${({ theme }) => theme.media.tablet} { ... }
```

- Use `theme.media.*` helpers for breakpoints (`mobile` ≤ 560, `tablet` ≤ 820, `laptop` ≤ 1100).
- Prefer fluid layouts (`grid`, `flex`, `minmax`, `clamp`) over fixed widths.
- Every screen must be checked at 375px, 768px and ≥ 1280px.
- No inline `style={{}}`.

## TypeScript

No `any`. Prefer `unknown` + type guard. If unavoidable, cast with a comment:
```ts
// third-party event — no types available yet
const raw = event.data as any; // eslint-disable-line @typescript-eslint/no-explicit-any
```

## Testing

Use **Vitest + @testing-library/react + @testing-library/user-event**. Wrap renders with the `renderWithProviders` helper from `src/utils/test/renderWithProviders.tsx` (ThemeProvider + MemoryRouter).

**Component**
```tsx
describe('ButtonGlobal', () => {
  it('renders label', () => {
    renderWithProviders(<ButtonGlobal label="OK" onClick={() => {}} />);
    expect(screen.getByText('OK')).toBeInTheDocument();
  });
  it('fires onClick', async () => {
    const fn = vi.fn();
    renderWithProviders(<ButtonGlobal label="OK" onClick={fn} />);
    await userEvent.click(screen.getByText('OK'));
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it('blocks click when disabled', async () => {
    const fn = vi.fn();
    renderWithProviders(<ButtonGlobal label="OK" onClick={fn} disabled />);
    await userEvent.click(screen.getByText('OK'));
    expect(fn).not.toHaveBeenCalled();
  });
});
```

**Hook**
```ts
it('sets user after signIn', async () => {
  const { result } = renderHook(() => useAuth());
  await act(async () => result.current.signIn({ email: 'a@b.com', password: '123' }));
  expect(result.current.user).not.toBeNull();
});
```

**Screen**
```tsx
it('renders without crashing', () => {
  const { container } = renderWithProviders(<HomeScreen />);
  expect(container).toBeTruthy();
});
```

Test behavior, not implementation. Cover: render, interactions, disabled/loading states, async flows, navigation calls.

## Delivery Checklist

Before marking work as done:

- [ ] No folder created outside the defined structure
- [ ] Component names use `camelCase + Global` convention
- [ ] Existing components checked and reused where possible
- [ ] `style.ts` used — no inline styles, no hardcoded theme values
- [ ] Responsive at mobile / tablet / desktop breakpoints
- [ ] No `any` without justification comment
- [ ] Navigation uses typed `ROUTES` map
- [ ] Tests exist for every new screen, component, and hook
- [ ] `npm run lint`, `npm run typecheck` and `npm test` pass
- [ ] No duplication introduced

Fix any failing item before responding.
