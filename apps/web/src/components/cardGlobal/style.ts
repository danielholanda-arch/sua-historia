import styled, { css } from 'styled-components';
import type { IStyledCardProps } from './types';

export const StyledCard = styled.article<IStyledCardProps>`
  background: ${({ theme }) => theme.colors.panel2};
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding: ${({ theme }) => theme.spacing.lg}px;
  min-width: 0;

  ${({ $variant, theme }) =>
    $variant === 'soft' &&
    css`
      background: ${theme.colors.panel};
      padding: ${theme.spacing.md}px;
    `}
`;
