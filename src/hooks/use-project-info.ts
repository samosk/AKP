import { fetchProjectMembers, fetchProjects, type Project, type ProjectMember } from '@/lib/projects';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/** Projektets namn, bild och medlemmar. Laddas om varje gång sidan får fokus. */
export function useProjectInfo(projectId: string | null) {
  const [project, setProject] = useState<Project | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!projectId) {
      setProject(null);
      setMembers([]);
      return;
    }
    try {
      // Samma funktioner som projektlistan. fetchProjects hämtar alla projekt, så byt gärna
      // mot en som hämtar ett enda när det finns en.
      const [projects, projectMembers] = await Promise.all([fetchProjects(), fetchProjectMembers(projectId)]);
      setProject(projects.find((candidate) => candidate.id === projectId) ?? null);
      setMembers(projectMembers);
      setError(null);
    } catch (e) {
      setError((e as { message?: string }).message ?? 'Något gick fel');
    }
  }, [projectId]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return { project, members, error, reload };
}