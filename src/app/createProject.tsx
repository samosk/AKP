import { Redirect, router } from 'expo-router';

import { CreateProjectForm } from '@/components/create-project/create-project-form';
import { LocalProjectsProvider } from '@/components/create-project/local-projects';

export default function CreateProjectScreen() {
  if (!__DEV__) return <Redirect href="/" />;

  function returnToProjectList() {
    router.dismissTo('/projectList');
  }

  return (
    <LocalProjectsProvider>
      <CreateProjectForm onCancel={returnToProjectList} onConfirm={returnToProjectList} />
    </LocalProjectsProvider>
  );
}
