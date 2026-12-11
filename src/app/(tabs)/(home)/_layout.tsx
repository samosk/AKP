import { AppStack } from "@/components/app-stack";
import { Stack } from "expo-router";

export default function HomeLayout() {
  return (
    <AppStack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="viewRoomPage"
        options={{
          title: "",
          headerBackVisible: false,
          headerLeft: () => null,
        }}
      />
      <Stack.Screen
        name="projectBudget"
        options={{
          title: "",
          headerBackVisible: false,
          headerLeft: () => null,
        }}
      />
      <Stack.Screen
        name="roomBudget"
        options={{
          title: "",
          headerBackVisible: false,
          headerLeft: () => null,
        }}
      />
    </AppStack>
  );
}
