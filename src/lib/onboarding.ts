import { supabase } from '@/lib/supabase';

/**
 * Call this on the last onboarding step.
 * It stores a flag on the user; the root layout listens for the change
 * and moves the user into the app by itself.
 */
export async function completeOnboarding() {
  const { error } = await supabase.auth.updateUser({ data: { onboarded: true } });
  if (error) throw error;
}