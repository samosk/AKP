import { AppStack } from '@/components/app-stack';
import { ProjectProvider } from '@/lib/project-context';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));
    return () => subscription.unsubscribe();
  }, []);

  if (loading) return null; // or a splash/spinner

  const signedIn = !!session;
  // Set by completeOnboarding(); new users don't have it yet
  const onboarded = session?.user.user_metadata?.onboarded === true;

  return (
    <ProjectProvider userId={session?.user.id ?? null}>
      <AppStack screenOptions={{ headerShown: false }}>
        {/* Signed out */}
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />
        </Stack.Protected>

        {/* Signed in, but hasn't finished onboarding */}
        <Stack.Protected guard={signedIn && !onboarded}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>

        {/* Signed in and onboarded */}
        <Stack.Protected guard={signedIn && onboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="projectList" />
          <Stack.Screen name="addFlow" options={{ presentation: 'modal', headerShown: false }} />
          <Stack.Screen name="addRoom" options={{ presentation: 'modal', headerShown: false }} />
					<Stack.Screen name="profile" options={{ presentation: 'modal', headerShown: false }} />
					<Stack.Screen name="members" options={{ presentation: 'modal', headerShown: false }} />
        </Stack.Protected>

        {/* Reachable from onboarding as well as from inside the app */}
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="createProject" />
        </Stack.Protected>
      </AppStack>
    </ProjectProvider>
  );
}
