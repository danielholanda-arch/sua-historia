import { act, renderHook, waitFor } from '@testing-library/react';
import { useStories } from '../useStories';

describe('useStories', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts empty when no stories exist yet', async () => {
    const { result } = renderHook(() => useStories());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.stories).toEqual([]);
  });

  it('generates blueprint and saves a draft', async () => {
    const { result } = renderHook(() => useStories());
    await waitFor(() => expect(result.current.loading).toBe(false));

    let blueprint;
    await act(async () => {
      blueprint = await result.current.generateBlueprint('Uma fantasia medieval com traição e epidemia');
    });

    expect(blueprint).toBeDefined();
    await act(async () => {
      await result.current.saveDraft({
        title: 'Nova História',
        subtitle: 'Teste de criação',
        premisePrompt: 'Uma fantasia medieval com traição e epidemia',
        tags: ['Fantasia'],
        blueprint: blueprint!,
      });
    });

    expect(result.current.stories.some((s) => s.title === 'Nova História')).toBe(true);
  });
});
