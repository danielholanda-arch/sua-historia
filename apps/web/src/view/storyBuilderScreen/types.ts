import type { StoryStepId, useStoryForm } from '@/hooks/useStoryForm';

export interface IStepOption {
  id: StoryStepId;
  label: string;
  required?: boolean;
}

export type StoryFormApi = ReturnType<typeof useStoryForm>;
