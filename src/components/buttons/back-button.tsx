import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

type Props = {
  label?: string | null;
};

export function BackButton({ label = 'Tillbaka' }: Props) {
  const router = useRouter();

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Gå tillbaka"
      activeOpacity={0.7}
      onPress={() => router.back()}
      hitSlop={10}
      style={styles.button}
    >
      <Ionicons name="chevron-back" size={24} color="#208AEF" />
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    color: '#208AEF',
    fontSize: 16,
    margin: 12,
  },
});