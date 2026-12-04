import type { ReactNode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { AuthProviderGlobal } from '@/providers/authProviderGlobal';
import { authService } from '@/services/authService';
import { useAuth } from '../useAuth';

describe('useAuth', () => {
  it('signs in and signs out user cleanly', async () => {
    const loginSpy = vi.spyOn(authService, 'login').mockResolvedValueOnce({
      token: 'tok-123',
      user: { id: 'user-local-1', login: 'daniel', displayName: 'Daniel Holanda' },
    });

    const wrapper = ({ children }: { children: ReactNode }) => (
      <AuthProviderGlobal initialUser={null}>{children}</AuthProviderGlobal>
    );

    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.user).toBeNull();

    await act(async () => {
      await result.current.signIn({ login: 'daniel', password: '123456' });
    });
    expect(result.current.user?.login).toBe('daniel');

    act(() => {
      result.current.signOut();
    });
    expect(result.current.user).toBeNull();

    loginSpy.mockRestore();
  });
});
