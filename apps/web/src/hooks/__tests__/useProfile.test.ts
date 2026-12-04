import { act, renderHook, waitFor } from '@testing-library/react';
import { useProfile } from '../useProfile';

describe('useProfile', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('loads and updates user profile', async () => {
    const { result } = renderHook(() => useProfile());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.profile?.displayName).toBe('Daniel Holanda');

    await act(async () => {
      if (result.current.profile) {
        await result.current.updateProfile({
          ...result.current.profile,
          displayName: 'Autor Teste',
        });
      }
    });

    expect(result.current.profile?.displayName).toBe('Autor Teste');
  });
});
