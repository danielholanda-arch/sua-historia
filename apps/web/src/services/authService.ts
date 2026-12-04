import type { IAuthUser, ILoginInput, ILoginResponse } from '@storyforge/shared';
import { apiRequest, clearAuthToken, setAuthToken } from './apiClient';

export const authService = {
  async login(input: ILoginInput): Promise<ILoginResponse> {
    const res = await apiRequest<ILoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setAuthToken(res.token);
    return res;
  },

  async me(): Promise<IAuthUser> {
    const res = await apiRequest<{ user: IAuthUser }>('/auth/me');
    return res.user;
  },

  logout(): void {
    clearAuthToken();
  },
};
