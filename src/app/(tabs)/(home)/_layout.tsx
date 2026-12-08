import { AppStack } from "@/components/app-stack";
import { BackButton } from "@/components/buttons/back-button";
import { Stack } from "expo-router";

export default function HomeLayout() {
  return (
    <AppStack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="viewRoomPage"
        options={{
          title: "",
          headerLeft: () => <BackButton />,
        }}
      />
      <Stack.Screen
        name="projectBudget"
        options={{
          title: "",
          headerLeft: () => <BackButton />,
        }}
      />
      <Stack.Screen
        name="roomBudget"
        options={{
          title: "",
          headerLeft: () => <BackButton />,
        }}
      />
    </AppStack>
  );
}
