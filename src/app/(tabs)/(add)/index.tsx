import { Screen } from '@/components/screen';
import { Text } from 'react-native';

export default function AddScreen() {
  return (
    <Screen>
      <Text style={{ fontSize: 25 }}>
        Här ska man kunna lägga till produkter/tjänster i appen
      </Text>
    </Screen>
  );
}