import { useCallback, useEffect, useState } from 'react';
import type { Profile } from '@/services/supabase';
import { supabase } from '@/services/supabase';
import { useAuthStore } from '@/store';

export function useProfile() {
  const userId = useAuthStore((s) => s.user?.id);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
      if (error) {
        setProfile(null);
        return;
      }
      setProfile(data as Profile);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { profile, loading, refresh };
}
