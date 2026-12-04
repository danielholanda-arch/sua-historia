import { act, renderHook } from '@testing-library/react';
import { storyService } from '@/services/storyService';
import { useStoryForm } from '../useStoryForm';

describe('useStoryForm', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('validates title length before saving and manages stats, keywords and commands', async () => {
    const saveDraft = vi.fn((input, id) => storyService.saveDraft(input, id));
    const publishStory = vi.fn((id) => storyService.publishStory(id));

    const { result } = renderHook(() => useStoryForm({ saveDraft, publishStory }));

    await act(async () => {
      await result.current.handleSaveDraft();
    });
    expect(result.current.errorMessage).toContain('pelo menos 2 caracteres');
    expect(saveDraft).not.toHaveBeenCalled();

    act(() => {
      result.current.setTitle('Outono em Seul');
      result.current.toggleGenreChip('Drama');
      result.current.toggleGenreChip('Romance');
      result.current.addStat();
      result.current.addKeywordEntry();
      result.current.addCommand();
    });

    const statId = result.current.blueprint.stats![0].id;
    const kwId = result.current.blueprint.keywordBook![0].id;
    const cmdId = result.current.blueprint.commands![0].id;

    act(() => {
      result.current.updateStat(statId, { name: 'Reputação', initialValue: 60 });
      result.current.updateKeywordEntry(kwId, {
        title: 'CampusTalk',
        keywords: ['campustalk', 'boato'],
        content: 'Rede anônima do campus.',
      });
      result.current.updateCommand(cmdId, {
        command: '/relacoes',
        description: 'Mostra vínculos',
        prompt: 'Resuma o clima entre o elenco.',
      });
    });

    await act(async () => {
      await result.current.handlePublish();
    });

    expect(saveDraft).toHaveBeenCalledTimes(1);
    expect(publishStory).toHaveBeenCalledTimes(1);
    expect(result.current.statusMessage).toContain('publicada');
    expect(result.current.blueprint.genre).toBe('Drama · Romance');
  });
});
