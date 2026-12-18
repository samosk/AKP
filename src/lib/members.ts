import { supabase } from '@/lib/supabase';

export type Member = {
  id: string;
  name: string;
  imageUrl: string | null;
  isOwner: boolean; // projektets skapare
};

export type MembersInfo = {
  members: Member[];
  canManage: boolean; // bara skaparen får lägga till och ta bort. Databasen kontrollerar det också.
};

export async function fetchMembers(projectId: string): Promise<MembersInfo> {
  const [session, project, collaborators] = await Promise.all([
    supabase.auth.getSession(),
    supabase.from('projects').select('owner_id').eq('id', projectId).single(),
    supabase.from('project_collaborators').select('user_id').eq('project_id', projectId),
  ]);

  if (project.error) throw project.error;
  if (collaborators.error) throw collaborators.error;

  const ownerId = project.data.owner_id as string;
  const ids = [...new Set([ownerId, ...(collaborators.data ?? []).map((row) => row.user_id as string)])];

  const { data: profiles, error } = await supabase.from('profiles').select('id, username, pfp_url').in('id', ids);
  if (error) throw error;

  const byId = new Map((profiles ?? []).map((profile) => [profile.id as string, profile]));

  const members = ids
    .map((id) => ({
      id,
      name: (byId.get(id)?.username as string | undefined) ?? 'Okänd',
      imageUrl: (byId.get(id)?.pfp_url as string | null | undefined) ?? null,
      isOwner: id === ownerId,
    }))
    .sort((a, b) => Number(b.isOwner) - Number(a.isOwner) || a.name.localeCompare(b.name, 'sv'));

  return { members, canManage: session.data.session?.user.id === ownerId };
}

export async function addMember(projectId: string, username: string) {
  if (username.trim() === '') throw new Error('Ange ett användarnamn.');

  const { error } = await supabase.rpc('add_project_member', { p_project: projectId, p_username: username });
  if (error) throw error;
}

export async function removeMember(projectId: string, userId: string) {
  const { data, error } = await supabase
    .from('project_collaborators')
    .delete()
    .eq('project_id', projectId)
    .eq('user_id', userId)
    .select('user_id');

  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Personen kunde inte tas bort.');
}