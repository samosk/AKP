import type { FloorDropdownData } from '@/components/dropdowns/floor-dropdown';
import { fetchFloors } from '@/lib/floors';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/** Projektets våningar och rum. Laddas om varje gång sidan får fokus, t.ex. efter att man lagt till ett rum. */
export function useFloors(projectId: string | null) {
  const [floors, setFloors] = useState<FloorDropdownData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!projectId) {
      setFloors([]);
      return;
    }
    try {
      setFloors(await fetchFloors(projectId));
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

  return { floors, loading, error, reload: load };
}