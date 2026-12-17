import { supabase } from '@/lib/supabase';
import * as ImagePicker from 'expo-image-picker';

export type Profile = {
  id: string;
  username: string;
  pfpUrl: string | null;
  email: string | null;
};

const BUCKET = 'avatars';
const MAX_BYTES = 5 * 1024 * 1024; // samma gräns som i bucketen, se profile.sql
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const errorMessage = (e: unknown) =>
  (e as { message?: string })?.message ?? 'Något gick fel';

export async function fetchProfile(): Promise<Profile> {
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw authError ?? new Error('Du är inte inloggad.');

  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, pfp_url')
    .eq('id', auth.user.id)
    .single();
  if (error) throw error;

  return { id: data.id, username: data.username, pfpUrl: data.pfp_url, email: auth.user.email ?? null };
}

// ---- Namn och e-post -----------------------------------------------------------
export async function updateUsername(userId: string, username: string) {
  const name = username.trim();
  if (name.length < 2 || name.length > 30) throw new Error('Namnet måste vara mellan 2 och 30 tecken.');

  const { error } = await supabase.from('profiles').update({ username: name }).eq('id', userId).select('id').single();
  if (error) throw error.code === '23505' ? new Error('Det namnet används redan.') : error;
}

/**
 * Ger 'changed' om adressen bytts direkt och 'pending' om Supabase ändå kräver en bekräftelse
 * (styrs av e-postinställningarna under Authentication i Supabase).
 */
export async function updateEmail(email: string): Promise<'changed' | 'pending'> {
  const value = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error('Ange en giltig e-postadress.');

  const { data, error } = await supabase.auth.updateUser({ email: value });
  if (error) throw error;

  return data.user.new_email ? 'pending' : 'changed';
}

// ---- Lösenord ------------------------------------------------------------------
export async function updatePassword(email: string, current: string, next: string) {
  if (next.length < 8) throw new Error('Lösenordet måste vara minst 8 tecken.');
  if (next === current) throw new Error('Det nya lösenordet måste skilja sig från det nuvarande.');

  // Kontrollera det gamla lösenordet först, så att ingen kan byta det på en olåst telefon
  const { error: verifyError } = await supabase.auth.signInWithPassword({ email, password: current });
  if (verifyError) throw new Error('Nuvarande lösenord stämmer inte.');

  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) throw error;
}

// ---- Profilbild -----------------------------------------------------------------
async function removeAvatarFiles(userId: string, keep?: string) {
  const { data } = await supabase.storage.from(BUCKET).list(userId);
  const old = (data ?? []).map((file) => `${userId}/${file.name}`).filter((path) => path !== keep);
  if (old.length > 0) await supabase.storage.from(BUCKET).remove(old);
}

/** Låter användaren välja en bild, laddar upp den och sparar adressen. Ger false om man avbröt. */
export async function pickAndUploadAvatar(userId: string): Promise<boolean> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });
  if (result.canceled) return false;

  const asset = result.assets[0];
  const contentType = asset.mimeType ?? 'image/jpeg';
  if (!ALLOWED_TYPES.includes(contentType)) throw new Error('Välj en bild av typen JPG, PNG eller WebP.');
  if (asset.fileSize && asset.fileSize > MAX_BYTES) throw new Error('Bilden är för stor. Max 5 MB.');

  const body = await (await fetch(asset.uri)).arrayBuffer();
  if (body.byteLength > MAX_BYTES) throw new Error('Bilden är för stor. Max 5 MB.');

  // Nytt filnamn varje gång, så att appen inte visar den gamla bilden från cachen
  const path = `${userId}/avatar-${Date.now()}`;
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, body, { contentType });
  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  const { error } = await supabase.from('profiles').update({ pfp_url: data.publicUrl }).eq('id', userId).select('id').single();
  if (error) throw error;

  await removeAvatarFiles(userId, path).catch(() => {}); // städa bort tidigare bilder
  return true;
}

export async function removeAvatar(userId: string) {
  const { error } = await supabase.from('profiles').update({ pfp_url: null }).eq('id', userId).select('id').single();
  if (error) throw error;
  await removeAvatarFiles(userId).catch(() => {});
}

// ---- Ta bort konto ---------------------------------------------------------------
// Kräver funktionen delete_my_account i databasen, se profile.sql
export async function deleteAccount(userId: string) {
  await removeAvatarFiles(userId).catch(() => {});

  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw error;

  await supabase.auth.signOut({ scope: 'local' }); // sessionen finns inte längre på servern
}