import { StyledButton } from './style';
import type { IButtonProps } from './types';

export function ButtonGlobal({
  label,
  variant = 'secondary',
  fullWidth = false,
  type = 'button',
  ...rest
}: IButtonProps) {
  return (
    <StyledButton type={type} $variant={variant} $fullWidth={fullWidth} {...rest}>
      {label}
    </StyledButton>
  );
}
