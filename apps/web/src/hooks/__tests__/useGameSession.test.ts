import { act, renderHook, waitFor } from '@testing-library/react';
import { sessionService } from '@/services/sessionService';
import { storyService } from '@/services/storyService';
import { useGameSession } from '../useGameSession';

describe('useGameSession', () => {
  let sessionId = '';

  beforeEach(async () => {
    window.localStorage.clear();
    const blueprint = await storyService.generateBlueprintFromPrompt(
      'Fantasia medieval com traição na corte.',
    );
    const story = await storyService.saveDraft({
      title: 'A Praga do Sono Pálido',
      subtitle: 'Teste',
      premisePrompt: 'Fantasia medieval com traição na corte.',
      tags: ['Fantasia'],
      blueprint,
    });
    const created = await sessionService.createSession(story);
    sessionId = created.id;
  });

  it('loads session and appends turns when sending an action', async () => {
    const { result } = renderHook(() => useGameSession(sessionId));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.session?.storyTitle).toBe('A Praga do Sono Pálido');

    const initialTurns = result.current.session?.turns.length ?? 0;

    await act(async () => {
      await result.current.sendAction('Quero solicitar uma audiência com o rei.');
    });

    expect(result.current.session?.turns.length).toBe(initialTurns + 2);
    expect(result.current.session?.turnCount).toBe(2);
  });
});
