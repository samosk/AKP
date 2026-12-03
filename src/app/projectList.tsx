import { NavButton } from '@/components/nav-button';
import { Screen } from '@/components/screen';
import { Text } from 'react-native';

export default function ProjectListScreen() {
  return (
    <Screen>
      <Text style={{ fontSize: 25 }}>
        Här kan man se en lista av alla sina projekt
      </Text>
      <NavButton href="/(tabs)/(home)" label="Startsida" />
    </Screen>
  );
}