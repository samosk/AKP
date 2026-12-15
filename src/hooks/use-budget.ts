import { fetchProjectBudget, type ProjectBudget } from '@/lib/budget';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/** Hämtar projektets budget och laddar om den varje gång sidan får fokus (t.ex. efter att man lagt till något). */
export function useProjectBudget(projectId: string | null) {
  const [data, setData] = useState<ProjectBudget | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!projectId) {
      setData(null);
      return;
    }
    try {
      setData(await fetchProjectBudget(projectId));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Något gick fel');
    }
  }, [projectId]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load().finally(() => setLoading(false));
    }, [load]),
  );

  return { data, loading, error, reload: load };
}