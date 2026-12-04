import type { ReactNode } from 'react';

export type CardVariant = 'default' | 'soft';

export interface ICardGlobalProps {
  children: ReactNode;
  variant?: CardVariant;
  className?: string;
}

export interface IStyledCardProps {
  $variant: CardVariant;
}
