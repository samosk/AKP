import { Ionicons } from '@expo/vector-icons';
import type { ColorValue } from 'react-native';

type Props = {
  name: React.ComponentProps<typeof Ionicons>['name'];
  color: ColorValue;
  size: number;
};

export function TabIcon({ name, color, size }: Props) {
  return <Ionicons name={name} color={color as string} size={size} />;
}