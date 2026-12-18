import { fetchMembers, type MembersInfo } from '@/lib/members';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export function useMembers(projectId: string | null) {
  const [info, setInfo] = useState<MembersInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!projectId) {
      setInfo(null);
      return;
    }
    try {
      setInfo(await fetchMembers(projectId));
      setError(null);
    } catch (e) {
      setError((e as { message?: string }).message ?? 'Något gick fel');
    }
  }, [projectId]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      reload().finally(() => setLoading(false));
    }, [reload]),
  );

  return { info, loading, error, reload };
}