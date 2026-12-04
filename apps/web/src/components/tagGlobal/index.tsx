import { StyledTag } from './style';
import type { ITagGlobalProps } from './types';

export function TagGlobal({ children, tone = 'neutral' }: ITagGlobalProps) {
  return <StyledTag $tone={tone}>{children}</StyledTag>;
}
