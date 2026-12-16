import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { PropsWithChildren } from 'react';

export type LocalProjectFloor = {
  floor_number: number;
  is_basement: boolean;
};

export type NewLocalProject = {
  name: string;
  type: string;
  budget: number | null;
  floors: readonly LocalProjectFloor[];
};

export type LocalProject = NewLocalProject & {
  id: string;
};

type LocalProjectsContextValue = {
  projects: readonly LocalProject[];
  addProject: (input: NewLocalProject) => void;
};

const LocalProjectsContext = createContext<LocalProjectsContextValue | null>(null);

export function LocalProjectsProvider({ children }: PropsWithChildren) {
  const [projects, setProjects] = useState<LocalProject[]>([]);
  const nextProjectId = useRef(1);

  const addProject = useCallback((input: NewLocalProject) => {
    const project: LocalProject = {
      ...input,
      id: `local-${nextProjectId.current++}`,
      floors: input.floors.map((floor) => ({ ...floor })),
    };

    setProjects((currentProjects) => [project, ...currentProjects]);
  }, []);

  const value = useMemo(() => ({ projects, addProject }), [projects, addProject]);

  return (
    <LocalProjectsContext.Provider value={value}>
      {children}
    </LocalProjectsContext.Provider>
  );
}

export function useLocalProjects() {
  const context = useContext(LocalProjectsContext);
  if (!context) {
    throw new Error('useLocalProjects must be used within a LocalProjectsProvider.');
  }

  return context;
}
