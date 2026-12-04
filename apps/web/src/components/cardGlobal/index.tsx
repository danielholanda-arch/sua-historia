import { StyledCard } from './style';
import type { ICardGlobalProps } from './types';

export function CardGlobal({ children, variant = 'default', className }: ICardGlobalProps) {
  return (
    <StyledCard $variant={variant} className={className}>
      {children}
    </StyledCard>
  );
}
