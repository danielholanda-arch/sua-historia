import type { ReactNode } from 'react';

export type TagTone = 'neutral' | 'gold' | 'teal' | 'purple' | 'red';

export interface ITagGlobalProps {
  children: ReactNode;
  tone?: TagTone;
}

export interface IStyledTagProps {
  $tone: TagTone;
}
