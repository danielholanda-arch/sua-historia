import type { IUserProfile } from '@storyforge/shared';
import { SEED_PROFILE } from '@/constants/seedData';
import { ApiHttpError, apiRequest } from './apiClient';
import { storageService } from './storageService';

const PROFILE_KEY = 'storyforge:profile:v1';

export const profileService = {
  async getProfile(): Promise<IUserProfile> {
    try {
      const profile = await apiRequest<IUserProfile>('/profile');
      return { ...SEED_PROFILE, ...profile, characters: profile.characters ?? [] };
    } catch (error) {
      if (error instanceof ApiHttpError) throw error;
      const stored = storageService.get<IUserProfile>(PROFILE_KEY, SEED_PROFILE);
      return { ...SEED_PROFILE, ...stored, characters: stored.characters ?? [] };
    }
  },

  async updateProfile(profile: IUserProfile): Promise<IUserProfile> {
    try {
      return await apiRequest<IUserProfile>('/profile', {
        method: 'PUT',
        body: JSON.stringify(profile),
      });
    } catch (error) {
      if (error instanceof ApiHttpError) throw error;
      storageService.set(PROFILE_KEY, profile);
      return profile;
    }
  },
};
