import { useCallback, useState } from 'react';
import type {
  IStory,
  IStoryBlueprint,
  IStoryCharacter,
  IStoryCommand,
  IStoryEvent,
  IStoryKeywordEntry,
  IStoryLocation,
  IStoryRule,
  IStoryStat,
} from '@storyforge/shared';
import { createEmptyBlueprint } from '@/utils/createEmptyBlueprint';
import { processCoverImageUpload } from '@/utils/imageUpload';

export type StoryStepId =
  | 'profile'
  | 'settings'
  | 'intro'
  | 'world'
  | 'stats'
  | 'keywords'
  | 'commands';

export interface IUseStoryFormDeps {
  saveDraft: (
    input: {
      title: string;
      subtitle: string;
      coverImage?: string;
      premisePrompt: string;
      tags: string[];
      blueprint: IStoryBlueprint;
    },
    existingId?: string,
  ) => Promise<IStory>;
  publishStory: (storyId: string) => Promise<IStory | null>;
}

function makeUid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function normalizeBlueprint(raw?: IStoryBlueprint): IStoryBlueprint {
  const base = createEmptyBlueprint();
  if (!raw) return base;
  return {
    ...base,
    ...raw,
    rules: raw.rules ?? [],
    characters: raw.characters ?? [],
    locations: raw.locations ?? [],
    acts: raw.acts?.length ? raw.acts : base.acts,
    events: raw.events ?? [],
    stats: raw.stats ?? [],
    keywordBook: raw.keywordBook ?? [],
    commands: raw.commands ?? [],
  };
}

export function useStoryForm({ saveDraft, publishStory }: IUseStoryFormDeps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [coverImage, setCoverImage] = useState<string>('');
  const [premisePrompt, setPremisePrompt] = useState('');
  const [blueprint, setBlueprint] = useState<IStoryBlueprint>(() => createEmptyBlueprint());
  const [activeStep, setActiveStep] = useState<StoryStepId>('profile');
  const [savedId, setSavedId] = useState<string | undefined>(undefined);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const setTitleTracked = useCallback((value: string) => {
    setTitle(value);
    setIsDirty(true);
  }, []);

  const setSubtitleTracked = useCallback((value: string) => {
    setSubtitle(value);
    setIsDirty(true);
  }, []);

  const setPremisePromptTracked = useCallback((value: string) => {
    setPremisePrompt(value);
    setIsDirty(true);
  }, []);

  const loadStory = useCallback((story: IStory) => {
    setTitle(story.title);
    setSubtitle(story.subtitle);
    setCoverImage(story.coverImage ?? '');
    setPremisePrompt(story.premisePrompt);
    setBlueprint(normalizeBlueprint(story.blueprint));
    setSavedId(story.id);
    setActiveStep('profile');
    setStatusMessage('');
    setErrorMessage('');
    setIsDirty(false);
  }, []);

  const resetEmpty = useCallback(() => {
    setTitle('');
    setSubtitle('');
    setCoverImage('');
    setPremisePrompt('');
    setBlueprint(createEmptyBlueprint());
    setSavedId(undefined);
    setActiveStep('profile');
    setStatusMessage('');
    setErrorMessage('');
    setIsDirty(false);
  }, []);

  const applyGeneratedBlueprint = useCallback((generated: IStoryBlueprint) => {
    setBlueprint(normalizeBlueprint(generated));
    setIsDirty(true);
    setErrorMessage('');
    setStatusMessage('Estrutura gerada pela IA! Revise os passos e personalize como preferir.');
  }, []);

  const updateField = useCallback(
    <K extends keyof IStoryBlueprint>(field: K, value: IStoryBlueprint[K]) => {
      setBlueprint((prev) => ({ ...prev, [field]: value }));
      setIsDirty(true);
    },
    [],
  );

  const toggleGenreChip = useCallback((chip: string) => {
    setBlueprint((prev) => {
      const parts = prev.genre
        .split('·')
        .map((p) => p.trim())
        .filter(Boolean);
      const exists = parts.some(
        (p) => p.toLocaleLowerCase('pt-BR') === chip.toLocaleLowerCase('pt-BR'),
      );
      const next = exists
        ? parts.filter((p) => p.toLocaleLowerCase('pt-BR') !== chip.toLocaleLowerCase('pt-BR'))
        : [...parts, chip];
      return { ...prev, genre: next.join(' · ') };
    });
  }, []);

  const handleUploadCover = useCallback(async (file: File) => {
    setErrorMessage('');
    setUploadingCover(true);
    try {
      const dataUrl = await processCoverImageUpload(file);
      setCoverImage(dataUrl);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao carregar imagem.');
    } finally {
      setUploadingCover(false);
    }
  }, []);

  const removeCoverImage = useCallback(() => {
    setCoverImage('');
  }, []);

  // Regras
  const addRule = useCallback((label: string, description = '') => {
    if (!label.trim()) return;
    setBlueprint((prev) => ({
      ...prev,
      rules: [
        ...prev.rules,
        {
          id: makeUid('rule'),
          label: label.trim(),
          description: description.trim() || 'Regra definida pelo autor.',
          editable: true,
        },
      ],
    }));
  }, []);

  const updateRule = useCallback((ruleId: string, patch: Partial<IStoryRule>) => {
    setBlueprint((prev) => ({
      ...prev,
      rules: prev.rules.map((r) => (r.id === ruleId ? { ...r, ...patch } : r)),
    }));
  }, []);

  const removeRule = useCallback((ruleId: string) => {
    setBlueprint((prev) => ({
      ...prev,
      rules: prev.rules.filter((r) => r.id !== ruleId),
    }));
  }, []);

  // Atos
  const updateAct = useCallback((actNumber: number, field: 'title' | 'summary', value: string) => {
    setBlueprint((prev) => ({
      ...prev,
      acts: prev.acts.map((act) => (act.number === actNumber ? { ...act, [field]: value } : act)),
    }));
  }, []);

  // Eventos
  const addEvent = useCallback(() => {
    setBlueprint((prev) => ({
      ...prev,
      events: [
        ...prev.events,
        {
          id: makeUid('evt'),
          title: '',
          kind: 'world_event',
          importance: 'core',
          inevitability: 'preventable',
          triggerMinWorldDay: 1,
          regions: [],
          discoveryMode: 'contextual',
          summary: '',
        },
      ],
    }));
  }, []);

  const updateEvent = useCallback((eventId: string, patch: Partial<IStoryEvent>) => {
    setBlueprint((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === eventId ? { ...e, ...patch } : e)),
    }));
  }, []);

  const removeEvent = useCallback((eventId: string) => {
    setBlueprint((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== eventId),
    }));
  }, []);

  // Personagens
  const addCharacter = useCallback(() => {
    setBlueprint((prev) => ({
      ...prev,
      characters: [
        ...prev.characters,
        {
          id: makeUid('char'),
          name: '',
          role: '',
          motivation: '',
          initialLocationId: prev.locations[0]?.id ?? '',
          isAlive: true,
        },
      ],
    }));
  }, []);

  const updateCharacter = useCallback((charId: string, patch: Partial<IStoryCharacter>) => {
    setBlueprint((prev) => ({
      ...prev,
      characters: prev.characters.map((c) => (c.id === charId ? { ...c, ...patch } : c)),
    }));
  }, []);

  const removeCharacter = useCallback((charId: string) => {
    setBlueprint((prev) => ({
      ...prev,
      characters: prev.characters.filter((c) => c.id !== charId),
    }));
  }, []);

  // Locais
  const addLocation = useCallback(() => {
    setBlueprint((prev) => ({
      ...prev,
      locations: [
        ...prev.locations,
        {
          id: makeUid('loc'),
          name: '',
          region: '',
          description: '',
        },
      ],
    }));
  }, []);

  const updateLocation = useCallback((locId: string, patch: Partial<IStoryLocation>) => {
    setBlueprint((prev) => ({
      ...prev,
      locations: prev.locations.map((l) => (l.id === locId ? { ...l, ...patch } : l)),
    }));
  }, []);

  const removeLocation = useCallback((locId: string) => {
    setBlueprint((prev) => ({
      ...prev,
      locations: prev.locations.filter((l) => l.id !== locId),
    }));
  }, []);

  // Atributos (Stats)
  const addStat = useCallback(() => {
    setBlueprint((prev) => ({
      ...prev,
      stats: [
        ...(prev.stats ?? []),
        {
          id: makeUid('stat'),
          name: '',
          initialValue: 50,
          minValue: 0,
          maxValue: 100,
          description: '',
        },
      ],
    }));
  }, []);

  const updateStat = useCallback((statId: string, patch: Partial<IStoryStat>) => {
    setBlueprint((prev) => ({
      ...prev,
      stats: (prev.stats ?? []).map((s) => (s.id === statId ? { ...s, ...patch } : s)),
    }));
  }, []);

  const removeStat = useCallback((statId: string) => {
    setBlueprint((prev) => ({
      ...prev,
      stats: (prev.stats ?? []).filter((s) => s.id !== statId),
    }));
  }, []);

  // Livro-Chave (Keyword Book)
  const addKeywordEntry = useCallback(() => {
    setBlueprint((prev) => ({
      ...prev,
      keywordBook: [
        ...(prev.keywordBook ?? []),
        {
          id: makeUid('kw'),
          title: '',
          keywords: [],
          content: '',
        },
      ],
    }));
  }, []);

  const updateKeywordEntry = useCallback(
    (entryId: string, patch: Partial<IStoryKeywordEntry>) => {
      setBlueprint((prev) => ({
        ...prev,
        keywordBook: (prev.keywordBook ?? []).map((entry) =>
          entry.id === entryId ? { ...entry, ...patch } : entry,
        ),
      }));
    },
    [],
  );

  const removeKeywordEntry = useCallback((entryId: string) => {
    setBlueprint((prev) => ({
      ...prev,
      keywordBook: (prev.keywordBook ?? []).filter((entry) => entry.id !== entryId),
    }));
  }, []);

  // Comandos / (Slash Commands)
  const addCommand = useCallback(() => {
    setBlueprint((prev) => ({
      ...prev,
      commands: [
        ...(prev.commands ?? []),
        {
          id: makeUid('cmd'),
          command: '/',
          description: '',
          prompt: '',
        },
      ],
    }));
  }, []);

  const updateCommand = useCallback((cmdId: string, patch: Partial<IStoryCommand>) => {
    setBlueprint((prev) => ({
      ...prev,
      commands: (prev.commands ?? []).map((cmd) => (cmd.id === cmdId ? { ...cmd, ...patch } : cmd)),
    }));
  }, []);

  const removeCommand = useCallback((cmdId: string) => {
    setBlueprint((prev) => ({
      ...prev,
      commands: (prev.commands ?? []).filter((cmd) => cmd.id !== cmdId),
    }));
  }, []);

  const persistDraft = useCallback(async () => {
    if (title.trim().length < 2) {
      setErrorMessage('Informe um título com pelo menos 2 caracteres antes de salvar.');
      setActiveStep('profile');
      return null;
    }

    setErrorMessage('');
    const cleanCharacters = blueprint.characters.filter(
      (c) => c.name.trim() || c.role.trim() || c.motivation.trim(),
    );
    const cleanLocations = blueprint.locations.filter(
      (l) => l.name.trim() || l.region.trim() || l.description.trim(),
    );
    const cleanEvents = blueprint.events.filter((e) => e.title.trim() || e.summary.trim());
    const cleanStats = (blueprint.stats ?? []).filter((s) => s.name.trim());
    const cleanKeywords = (blueprint.keywordBook ?? [])
      .map((entry) => ({
        ...entry,
        title: entry.title.trim(),
        content: entry.content.trim(),
        keywords: entry.keywords.map((k) => k.trim()).filter(Boolean),
      }))
      .filter((k) => k.title || k.content || k.keywords.length > 0);
    const cleanCommands = (blueprint.commands ?? [])
      .filter((c) => c.command.trim().replace(/^\//, '').length > 0)
      .map((c) => ({
        ...c,
        command: c.command.trim().startsWith('/') ? c.command.trim() : `/${c.command.trim()}`,
      }));

    const tags = blueprint.genre
      .split('·')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const saved = await saveDraft(
        {
          title: title.trim(),
          subtitle: subtitle.trim(),
          coverImage: coverImage || '',
          premisePrompt: premisePrompt.trim(),
          tags,
          blueprint: {
            ...blueprint,
            characters: cleanCharacters,
            locations: cleanLocations,
            events: cleanEvents,
            stats: cleanStats,
            keywordBook: cleanKeywords,
            commands: cleanCommands,
          },
        },
        savedId,
      );

      setSavedId(saved.id);
      setIsDirty(false);
      return saved;
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao salvar a história.');
      return null;
    }
  }, [title, subtitle, coverImage, premisePrompt, blueprint, savedId, saveDraft]);

  const handleSaveDraft = useCallback(async () => {
    const saved = await persistDraft();
    if (saved) setStatusMessage(`Rascunho "${saved.title}" salvo.`);
  }, [persistDraft]);

  const handlePublish = useCallback(async () => {
    const saved = await persistDraft();
    if (!saved) return;
    const published = await publishStory(saved.id);
    if (published) {
      setSavedId(published.id);
      setStatusMessage(`Versão v${published.version} publicada na aba Histórias.`);
    }
  }, [persistDraft, publishStory]);

  return {
    title,
    setTitle: setTitleTracked,
    subtitle,
    setSubtitle: setSubtitleTracked,
    coverImage,
    premisePrompt,
    setPremisePrompt: setPremisePromptTracked,
    blueprint,
    activeStep,
    setActiveStep,
    savedId,
    setSavedId,
    statusMessage,
    errorMessage,
    setErrorMessage,
    uploadingCover,
    isDirty,
    loadStory,
    resetEmpty,
    applyGeneratedBlueprint,
    updateField,
    toggleGenreChip,
    handleUploadCover,
    removeCoverImage,
    addRule,
    updateRule,
    removeRule,
    updateAct,
    addEvent,
    updateEvent,
    removeEvent,
    addCharacter,
    updateCharacter,
    removeCharacter,
    addLocation,
    updateLocation,
    removeLocation,
    addStat,
    updateStat,
    removeStat,
    addKeywordEntry,
    updateKeywordEntry,
    removeKeywordEntry,
    addCommand,
    updateCommand,
    removeCommand,
    handleSaveDraft,
    handlePublish,
  };
}
