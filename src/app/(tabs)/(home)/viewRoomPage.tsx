import { NavButton } from '@/components/nav-button';
import { Screen } from '@/components/screen';
import { Text } from 'react-native';

export default function ViewRoomScreen() {
  return (
    <Screen>
      <Text style={{ fontSize: 25 }}>
        Här ser man innehållet i ett rum
      </Text>
            <NavButton href="/roomBudget" label="Rumsbudget" />

    </Screen>
  );
}