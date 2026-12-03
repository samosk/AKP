import { Screen } from '@/components/screen';
import { Text } from 'react-native';

export default function ListScreen() {
  return (
    <Screen>
      <Text style={{ fontSize: 25 }}>
        Här kan man se en lista av alla sina produkter
      </Text>
    </Screen>
  );
}