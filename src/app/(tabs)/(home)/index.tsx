import { Text } from 'react-native';

import { NavButton } from '@/components/nav-button';
import { Screen } from '@/components/screen';

export default function HomeScreen() {
  return (
    <Screen>
      <Text style={{ fontSize: 25 }}>
        Helloing, här startar appen (Projektsidan)
      </Text>

      <NavButton href="/viewRoomPage" label="Rumsöversikt" />

      <NavButton href="/projectBudget" label="Projektbudget" />
      <NavButton href="/projectList" label="Mina projekt"></NavButton>
    </Screen>
  );
}

