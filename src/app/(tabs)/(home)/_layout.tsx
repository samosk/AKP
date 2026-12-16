import { AppStack } from "@/components/app-stack";
import { Stack } from "expo-router";

export default function HomeLayout() {
  return (
    <AppStack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="viewRoomPage"
        options={{
          title: "",
        }}
      />
      <Stack.Screen
        name="projectBudget"
        options={{
          title: "",
        }}
      />
      <Stack.Screen
        name="roomBudget"
        options={{
          title: "",
        }}
      />
    </AppStack>
  );
}
