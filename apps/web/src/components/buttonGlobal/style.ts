import styled, { css } from 'styled-components';
import type { IStyledButtonProps } from './types';

export const StyledButton = styled.button<IStyledButtonProps>`
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: ${({ theme }) => theme.colors.panel3};
  color: ${({ theme }) => theme.colors.text};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding: ${({ theme }) => `${theme.spacing.xs - 1}px ${theme.spacing.sm}px`};
  font-size: ${({ theme }) => theme.fontSizes.sm}px;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  transition: ${({ theme }) => theme.transitions.fast};
  white-space: nowrap;
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.secondaryHover};
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.primaryLight};
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  ${({ $variant, theme }) =>
    $variant === 'primary' &&
    css`
      background: ${theme.colors.primary};
      border-color: ${theme.colors.primaryLight};
      color: ${theme.colors.primaryContrast};

      &:hover:not(:disabled) {
        background: ${theme.colors.primaryLight};
        border-color: ${theme.colors.primaryLight};
        color: ${theme.colors.primaryContrast};
      }
    `}
`;
