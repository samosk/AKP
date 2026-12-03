import { TabIcon } from '@/components/tab-icon';
import { Tabs } from 'expo-router';

//Bottom tab bar, navigates to each of the subfolders
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="(home)"
        options={{
          title: 'Projekt',
          tabBarIcon: ({ color, size }) => (
            <TabIcon name="home-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="(add)"
        options={{
          title: 'Lägg till',
          tabBarIcon: ({ color, size }) => (
            <TabIcon name="add" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="(list)"
        options={{
          title: 'Listor',
          tabBarIcon: ({ color, size }) => (
            <TabIcon name="list" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
    
  );
}