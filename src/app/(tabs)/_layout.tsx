import { TabIcon } from '@/components/tab-icon';
import { Tabs, useRouter } from 'expo-router';

//Bottom tab bar, navigates to each of the subfolders
export default function TabsLayout() {
  const router = useRouter();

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
        listeners={{
          tabPress: (event) => {
            event.preventDefault();
            router.push('/addFlow');
          },
        }}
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
