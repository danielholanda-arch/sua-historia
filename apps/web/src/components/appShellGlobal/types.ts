import type { ReactNode } from 'react';

export interface IAppShellGlobalProps {
  title: string;
  eyebrow?: string;
  actions?: ReactNode;
  hideSidebar?: boolean;
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
}

export interface ISidebarStateProps {
  $isOpen: boolean;
  $alwaysDrawer?: boolean;
}
