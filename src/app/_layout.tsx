import { AppStack } from '@/components/app-stack';
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <AppStack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="projectList"
        options={{
          headerShown: false,
        }}
      />
    </AppStack>
  );
}