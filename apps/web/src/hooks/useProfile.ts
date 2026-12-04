import { useCallback, useEffect, useState } from 'react';
import type { IUserProfile } from '@storyforge/shared';
import { profileService } from '@/services/profileService';

export function useProfile() {
  const [profile, setProfile] = useState<IUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void profileService
      .getProfile()
      .then((data) => {
        if (active) setProfile(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateProfile = useCallback(async (next: IUserProfile) => {
    setSaving(true);
    try {
      const saved = await profileService.updateProfile(next);
      setProfile(saved);
      return saved;
    } finally {
      setSaving(false);
    }
  }, []);

  return {
    profile,
    loading,
    saving,
    updateProfile,
  };
}
