import { Pressable, StyleSheet, Text } from 'react-native';

export type DeleteButtonProps = {
  onDelete: () => void;
};

export function DeleteButton({ onDelete }: DeleteButtonProps) {
  return (
    <Pressable
      onPress={onDelete}
      accessibilityRole="button"
      accessibilityLabel="Ta bort instans"
      hitSlop={8}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.label}>×</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    fontSize: 26,
    color: '#FF3B30',
  },

  pressed: {
    opacity: 0.7,
  },
});