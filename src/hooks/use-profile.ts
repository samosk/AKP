import { fetchProfile, type Profile } from '@/lib/profile';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/** Den inloggade användarens profil. Laddas om varje gång sidan får fokus. */
export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setProfile(await fetchProfile());
      setError(null);
    } catch (e) {
      setError((e as { message?: string }).message ?? 'Något gick fel');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      reload().finally(() => setLoading(false));
    }, [reload]),
  );

  return { profile, loading, error, reload };
}