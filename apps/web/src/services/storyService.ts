import {
  buildFallbackBlueprint,
  type ICreateStoryInput,
  type IStory,
  type IStoryBlueprint,
} from '@storyforge/shared';
import { SEED_STORIES } from '@/constants/seedData';
import { ApiHttpError, apiRequest } from './apiClient';
import { storageService } from './storageService';

const STORIES_KEY = 'storyforge:stories:v1';

function readStories(): IStory[] {
  return storageService.get<IStory[]>(STORIES_KEY, SEED_STORIES);
}

function writeStories(stories: IStory[]): void {
  storageService.set(STORIES_KEY, stories);
}

export const storyService = {
  async listStories(mineOnly = false): Promise<IStory[]> {
    try {
      const path = mineOnly ? '/stories?mine=true' : '/stories';
      return await apiRequest<IStory[]>(path);
    } catch (error) {
      if (error instanceof ApiHttpError) throw error;
      return readStories();
    }
  },

  async getStoryById(id: string): Promise<IStory | null> {
    try {
      return await apiRequest<IStory>(`/stories/${encodeURIComponent(id)}`);
    } catch (error) {
      if (error instanceof ApiHttpError) {
        if (error.status === 404) return null;
        throw error;
      }
      return readStories().find((story) => story.id === id) ?? null;
    }
  },

  async generateBlueprintFromPrompt(premisePrompt: string): Promise<IStoryBlueprint> {
    try {
      return await apiRequest<IStoryBlueprint>('/stories/generate', {
        method: 'POST',
        body: JSON.stringify({ premisePrompt }),
      });
    } catch (error) {
      if (error instanceof ApiHttpError) throw error;
      return buildFallbackBlueprint(premisePrompt);
    }
  },

  async saveDraft(input: ICreateStoryInput, existingId?: string): Promise<IStory> {
    try {
      if (existingId) {
        return await apiRequest<IStory>(`/stories/${encodeURIComponent(existingId)}`, {
          method: 'PATCH',
          body: JSON.stringify(input),
        });
      }
      return await apiRequest<IStory>('/stories', {
        method: 'POST',
        body: JSON.stringify(input),
      });
    } catch (error) {
      if (error instanceof ApiHttpError) throw error;
      const stories = readStories();
      const now = new Date().toISOString();

      if (existingId) {
        const updated = stories.map((story) =>
          story.id === existingId ? { ...story, ...input, updatedAt: now } : story,
        );
        writeStories(updated);
        const found = updated.find((s) => s.id === existingId);
        if (found) return found;
      }

      const created: IStory = {
        id: `story-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: input.title,
        subtitle: input.subtitle,
        coverImage: input.coverImage,
        authorName: 'Autor local',
        premisePrompt: input.premisePrompt,
        status: 'draft',
        version: 1,
        estimatedMinutes: 30,
        tags: input.tags.length > 0 ? input.tags : [input.blueprint.genre],
        blueprint: input.blueprint,
        updatedAt: now,
      };

      writeStories([created, ...stories]);
      return created;
    }
  },

  async publishStory(storyId: string): Promise<IStory | null> {
    try {
      return await apiRequest<IStory>(`/stories/${encodeURIComponent(storyId)}/publish`, {
        method: 'POST',
      });
    } catch (error) {
      if (error instanceof ApiHttpError) throw error;
      const stories = readStories();
      let published: IStory | null = null;
      const now = new Date().toISOString();

      const updated = stories.map((story) => {
        if (story.id !== storyId) return story;
        published = {
          ...story,
          status: 'published',
          version: story.status === 'published' ? story.version + 1 : story.version,
          updatedAt: now,
        };
        return published;
      });

      writeStories(updated);
      return published;
    }
  },

  async deleteStory(storyId: string): Promise<void> {
    try {
      await apiRequest<{ deleted: boolean }>(`/stories/${encodeURIComponent(storyId)}`, {
        method: 'DELETE',
      });
    } catch (error) {
      if (error instanceof ApiHttpError && error.status !== 404) {
        throw error;
      }
    }

    const remaining = readStories().filter((story) => story.id !== storyId);
    writeStories(remaining);

    try {
      const rawSessions = window.localStorage.getItem('storyforge:sessions:v1');
      if (rawSessions) {
        const parsed = JSON.parse(rawSessions) as Array<{ storyId: string }>;
        window.localStorage.setItem(
          'storyforge:sessions:v1',
          JSON.stringify(parsed.filter((s) => s.storyId !== storyId)),
        );
      }
    } catch {
      // ignora erro de localStorage
    }
  },
};
