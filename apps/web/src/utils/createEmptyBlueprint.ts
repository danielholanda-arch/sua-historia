import type { IStoryBlueprint } from '@storyforge/shared';

export function createEmptyBlueprint(): IStoryBlueprint {
  return {
    genre: '',
    tone: '',
    openingHook: '',
    globalCrisis: '',
    politicalPlot: '',
    rules: [],
    characters: [],
    locations: [],
    acts: [
      { number: 1, roman: 'I', title: '', summary: '' },
      { number: 2, roman: 'II', title: '', summary: '' },
      { number: 3, roman: 'III', title: '', summary: '' },
    ],
    events: [],
    stats: [],
    keywordBook: [],
    commands: [],
  };
}
