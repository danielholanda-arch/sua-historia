import styled, { css } from 'styled-components';
import type { IStyledTagProps } from './types';

export const StyledTag = styled.span<IStyledTagProps>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.pill}px;
  padding: 2px 8px;
  background: ${({ theme }) => theme.colors.keyBg};
  color: ${({ theme }) => theme.colors.textSoft};
  font-size: ${({ theme }) => theme.fontSizes.xs}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  letter-spacing: 0.2px;
  max-width: 100%;
  white-space: normal;
  word-break: break-word;
  line-height: 1.4;

  ${({ $tone, theme }) =>
    $tone === 'gold' &&
    css`
      color: ${theme.colors.gold};
      border-color: ${theme.colors.goldLine};
      background: ${theme.colors.gold}14;
    `}

  ${({ $tone, theme }) =>
    $tone === 'teal' &&
    css`
      color: ${theme.colors.teal};
      border-color: ${theme.colors.teal}55;
      background: ${theme.colors.teal}12;
    `}

  ${({ $tone, theme }) =>
    $tone === 'purple' &&
    css`
      color: ${theme.colors.primaryLight};
      border-color: ${theme.colors.primary}66;
      background: ${theme.colors.primary}18;
    `}

  ${({ $tone, theme }) =>
    $tone === 'red' &&
    css`
      color: ${theme.colors.red};
      border-color: ${theme.colors.red}66;
      background: ${theme.colors.red}14;
    `}
`;
