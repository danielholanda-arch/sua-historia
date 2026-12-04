import { useCallback, useEffect, useState } from 'react';
import type { ICreateStoryInput, IStory, IStoryBlueprint } from '@storyforge/shared';
import { storyService } from '@/services/storyService';

export interface IUseStoriesOptions {
  mineOnly?: boolean;
}

export function useStories(options: IUseStoriesOptions = {}) {
  const mineOnly = Boolean(options.mineOnly);
  const [stories, setStories] = useState<IStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const loadStories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await storyService.listStories(mineOnly);
      setStories(data);
    } finally {
      setLoading(false);
    }
  }, [mineOnly]);

  useEffect(() => {
    let active = true;
    void storyService
      .listStories(mineOnly)
      .then((data) => {
        if (active) setStories(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mineOnly]);

  const getStoryById = useCallback(async (storyId: string): Promise<IStory | null> => {
    return storyService.getStoryById(storyId);
  }, []);

  const generateBlueprint = useCallback(async (prompt: string): Promise<IStoryBlueprint> => {
    setGenerating(true);
    try {
      return await storyService.generateBlueprintFromPrompt(prompt);
    } finally {
      setGenerating(false);
    }
  }, []);

  const saveDraft = useCallback(async (input: ICreateStoryInput, existingId?: string) => {
    const saved = await storyService.saveDraft(input, existingId);
    setStories((prev) => {
      const exists = prev.some((s) => s.id === saved.id);
      return exists ? prev.map((s) => (s.id === saved.id ? saved : s)) : [saved, ...prev];
    });
    return saved;
  }, []);

  const publishStory = useCallback(async (storyId: string) => {
    const published = await storyService.publishStory(storyId);
    if (!published) return null;
    setStories((prev) => prev.map((s) => (s.id === published.id ? published : s)));
    return published;
  }, []);

  const deleteStory = useCallback(async (storyId: string) => {
    await storyService.deleteStory(storyId);
    setStories((prev) => prev.filter((s) => s.id !== storyId));
  }, []);

  return {
    stories,
    loading,
    generating,
    loadStories,
    getStoryById,
    generateBlueprint,
    saveDraft,
    publishStory,
    deleteStory,
  };
}
