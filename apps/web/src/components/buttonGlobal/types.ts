import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'secondary';

export interface IButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label: string;
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

export interface IStyledButtonProps {
  $variant: ButtonVariant;
  $fullWidth: boolean;
}
