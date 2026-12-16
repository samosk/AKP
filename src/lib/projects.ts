import { supabase } from '@/lib/supabase';
import { decode } from 'base64-arraybuffer';

const PROJECT_IMAGES_BUCKET = 'project-images';

type ProjectRow = {
  id: string;
  owner_id: string;
  name: string;
  project_image?: string | null;
  budget: number | null;
  project_type: string | null;
  floors: {
    is_basement: boolean;
    rooms: {
      id: string;
      room_type: string;
    }[];
  }[];
  project_collaborators: {
    user_id: string;
  }[];
};

export type Project = {
  id: string;
  name: string;
  imageUrl: string | null;
  roomCount: number;
  bathroomCount: number;
  budget: number | null;
  projectType: string | null;
  floors: { is_basement: boolean }[];
  isOwner: boolean;
};

export type ProjectMember = {
  id: string;
  name: string | null;
  imageUrl: string | null;
};

export type ProjectUpdate = {
  name: string;
  projectType: string | null;
  budget: number | null;
};

export type ProjectSaveResult = ProjectUpdate & {
  imageUrl?: string;
};

// Kontrollerar om värdet redan är en vanlig bild-URL.
function imageUrl(value?: string | null) {
  return value && /^https?:\/\//i.test(value.trim())
    ? value.trim()
    : null;
}

// Hämtar tillfällig URL från privat bucket.
async function resolveProjectImage(path?: string | null) {
  if (!path) return null;

  const existingUrl = imageUrl(path);

  if (existingUrl) return existingUrl;

  const { data, error } = await supabase.storage
    .from(PROJECT_IMAGES_BUCKET)
    .createSignedUrl(path, 3600);

  if (error) {
    console.warn(
      'Kunde inte hämta projektbild:',
      error.message
    );

    return null;
  }

  return data.signedUrl;
}

// Hämtar projekten som användaren äger eller deltar i.
export async function fetchProjects(): Promise<Project[]> {
  const { data: session, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError) throw sessionError;

  const userId = session.session?.user.id;

  if (!userId) return [];

  const { data, error } = await supabase
    .from('projects')
    .select(
      '*, floors(is_basement, rooms(id, room_type)), project_collaborators(user_id)'
    )
    .order('updated_at', { ascending: false });

  if (error) throw error;

  return Promise.all(
    ((data ?? []) as unknown as ProjectRow[])
      .filter(project =>
        project.owner_id === userId ||
        project.project_collaborators?.some(
          member => member.user_id === userId
        )
      )
      .map(async project => {
        const rooms = (project.floors ?? []).flatMap(
          floor => floor.rooms ?? []
        );

        return {
          id: project.id,
          name: project.name,
          projectType: project.project_type ?? null,
          floors: project.floors ?? [],
          isOwner: project.owner_id === userId,
          imageUrl: await resolveProjectImage(
            project.project_image
          ),
          roomCount: rooms.length,
          bathroomCount: rooms.filter(
            room => room.room_type === 'badrum'
          ).length,
          budget: project.budget == null
            ? null
            : Number(project.budget),
        };
      })
  );
}

// Hämtar ägaren och projektets medlemmar.
export async function fetchProjectMembers(
  projectId: string
): Promise<ProjectMember[]> {
  const { data: project, error: projectError } =
    await supabase
      .from('projects')
      .select('owner_id, project_collaborators(user_id)')
      .eq('id', projectId)
      .single();

  if (projectError) throw projectError;

  const ids = [
    ...new Set([
      project.owner_id as string,
      ...(project.project_collaborators ?? []).map(
        member => member.user_id as string
      ),
    ].filter(Boolean)),
  ];

  if (!ids.length) return [];

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .in('id', ids);

  if (error) throw error;

  return ids.map(id => {
    const profile = data?.find(profile => profile.id === id);

    return {
      id,
      name: profile?.username ?? null,
      imageUrl: imageUrl(
        profile?.pfp_url ?? profile?.pfp_image
      ),
    };
  });
}

// Uppdaterar projektets information och eventuell projektbild.
export async function updateProject(
  projectId: string,
  changes: ProjectUpdate,
  imageBase64?: string
): Promise<ProjectSaveResult> {
  let imagePath: string | undefined;
  let newImageUrl: string | undefined;

  if (imageBase64) {
    const bytes = decode(imageBase64);

    if (bytes.byteLength > 5 * 1024 * 1024) {
      throw new Error('Bilden får vara högst 5 MB.');
    }

    // Varje projekt har en egen mapp i bucketen.
    imagePath =
      `${projectId}/${Date.now()}-${Math.random()
        .toString(36).slice(2)}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from(PROJECT_IMAGES_BUCKET)
      .upload(imagePath, bytes, {
        contentType: 'image/jpeg',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    // Skapar en tillfällig URL för visning i appen.
    const { data, error: urlError } = await supabase.storage
      .from(PROJECT_IMAGES_BUCKET)
      .createSignedUrl(imagePath, 3600);

    if (urlError) throw urlError;

    newImageUrl = data.signedUrl;
  }

  const { error } = await supabase
    .from('projects')
    .update({
      name: changes.name,
      project_type: changes.projectType,
      budget: changes.budget,

      // Bildkolumnen ändras endast om en ny bild har valts.
      ...(imagePath ? { project_image: imagePath } : {}),
    })
    .eq('id', projectId)
    .select('id')
    .single();

  if (error) throw error;

  return {
    ...changes,
    ...(newImageUrl ? { imageUrl: newImageUrl } : {}),
  };
}

// Tar bort ett projekt. Endast projektägaren får göra detta.
export async function deleteProject(projectId: string) {
  const { data, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;

  if (!data.user) {
    throw new Error('Du är inte inloggad.');
  }

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId)
    .eq('owner_id', data.user.id)
    .select('id')
    .single();

  if (error) throw error;
}