import { Colors, Spacing } from '@/constants/theme';
import { Pressable, StyleSheet, Text } from 'react-native';

const colors = Colors.light;

export type EditButtonProps = {
  label?: string;
  onPress: () => void;
};

export function EditButton({
  label = 'Redigera',
  onPress,
}: EditButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.three,
    backgroundColor: colors.cardBackground,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.blue,
  },

  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.blue,
  },

  pressed: {
    opacity: 0.7,
  },
});