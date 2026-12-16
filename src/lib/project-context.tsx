import AsyncStorage from '@react-native-async-storage/async-storage';
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	type ReactNode,
} from 'react';

type ProjectContextValue = {
  /** Det valda projektet, eller null om inget är valt. */
  projectId: string | null;
  setProjectId: (id: string | null) => void;
  /** true medan det sparade valet läses in när appen startar. */
  loading: boolean;
};

const ProjectContext = createContext<ProjectContextValue | null>(null);

// Ett val per inloggad användare, så att man inte ärver någon annans projekt vid byte av konto
const storageKey = (userId: string) => `selectedProjectId:${userId}`;

export function ProjectProvider({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [projectId, setProjectIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Läs in det sparade valet när användaren loggar in, och nollställ det när man loggar ut
  useEffect(() => {
    let cancelled = false;
    setProjectIdState(null);

    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    AsyncStorage.getItem(storageKey(userId))
      .then((saved) => {
        if (!cancelled) setProjectIdState(saved);
      })
      .catch(() => {}) // går det inte att läsa börjar man bara utan valt projekt
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const setProjectId = useCallback(
    (id: string | null) => {
      setProjectIdState(id);
      if (!userId) return;

      const save = id
        ? AsyncStorage.setItem(storageKey(userId), id)
        : AsyncStorage.removeItem(storageKey(userId));
      save.catch(() => {});
    },
    [userId],
  );

  const value = useMemo(() => ({ projectId, setProjectId, loading }), [projectId, setProjectId, loading]);

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) throw new Error('useProject måste användas inom en ProjectProvider');
  return context;
}