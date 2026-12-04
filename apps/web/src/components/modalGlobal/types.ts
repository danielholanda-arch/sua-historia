import type { ReactNode } from 'react';

export interface IModalGlobalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  size?: 'compact' | 'default' | 'wide';
  headerActions?: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}
