import type { NewLocalProject } from '@/components/create-project/local-projects';
import { supabase } from '@/lib/supabase';

/**
 * Saves a project and its floors to Supabase and returns the new project id.
 * If saving the floors fails, the project is removed again so nothing half-finished is left.
 */
export async function createProject(input: NewLocalProject): Promise<string> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Din session har gått ut. Logga in igen.');

  const { data: project, error } = await supabase
    .from('projects')
    .insert({
      owner_id: user.id,
      name: input.name,
      project_type: input.type,
      budget: input.budget,
    })
    .select('id')
    .single();
  if (error) throw error;

  // A plot ("Tomt") has no floors
  if (input.floors.length > 0) {
    const { error: floorError } = await supabase.from('floors').insert(
      input.floors.map((floor) => ({
        project_id: project.id,
        floor_number: floor.floor_number,
        is_basement: floor.is_basement,
      })),
    );
    if (floorError) {
      await supabase.from('projects').delete().eq('id', project.id);
      throw floorError;
    }
  }

  return project.id as string;
}