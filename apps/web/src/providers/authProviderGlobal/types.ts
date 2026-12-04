import type { ReactNode } from 'react';
import type { IAuthUser, ILoginInput } from '@storyforge/shared';

export interface IAuthContextValue {
  user: IAuthUser | null;
  loading: boolean;
  signIn: (input: ILoginInput) => Promise<IAuthUser>;
  signOut: () => void;
}

export interface IAuthProviderGlobalProps {
  children: ReactNode;
  initialUser?: IAuthUser | null;
}
