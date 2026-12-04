import { useContext } from 'react';
import { AuthContext } from '@/providers/authProviderGlobal';

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de AuthProviderGlobal.');
  }
  return ctx;
}
