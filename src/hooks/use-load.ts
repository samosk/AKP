import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/**
 * Hämtar data med `load` och laddar om varje gång sidan får fokus.
 * `load` måste vara memoiserad med useCallback.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setData(await load());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Något gick fel');
    }
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      reload().finally(() => setLoading(false));
    }, [reload]),
  );

  return { data, setData, loading, error, reload };
}