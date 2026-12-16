import { Colors, Spacing } from '@/constants/theme';
import { Pressable, StyleSheet, Text } from 'react-native';

const RED = '#FF3B30'; // finns inte i theme.ts än, samma röda som borttagningsknappen i redigeringsmodalen

export function RemoveButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: RED,
    backgroundColor: Colors.light.cardBackground,
  },
  pressed: { opacity: 0.7 },
  label: { color: RED, fontSize: 14, fontWeight: '700' },
});