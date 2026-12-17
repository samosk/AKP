import { Colors } from '@/constants/theme';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { StyleSheet, TouchableOpacity } from 'react-native';

type Props = {
  label?: string | null;
};

export function BackButton({ label }: Props) {
  const router = useRouter();

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label || 'Gå tillbaka'}
      activeOpacity={0.7}
      onPress={() => router.back()}
      hitSlop={10}
      style={styles.button}
    >
      <MaterialCommunityIcons name="arrow-left" size={28} color={Colors.light.text} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.light.cardBackground,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.12)',
  },
});
