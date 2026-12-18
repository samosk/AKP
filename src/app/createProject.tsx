import { router } from 'expo-router';

import { CreateProjectForm } from '@/components/create-project/create-project-form';
import type { NewLocalProject } from '@/components/create-project/local-projects';
import { createProject } from '@/lib/create-project';
import { useProject } from '@/lib/project-context';

export default function CreateProjectScreen() {
  const { setProjectId } = useProject();

  async function save(project: NewLocalProject) {
    const id = await createProject(project);
    setProjectId(id); // the new project becomes the active one
  }

  function leave() {
    router.dismissTo('/projectList');
  }

  return <CreateProjectForm onSave={save} onCancel={leave} onConfirm={leave} />;
}