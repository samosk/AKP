import { Colors, Spacing, Typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

type ChipProps = {
  label: string;
  active?: boolean;
  icon?: ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
};

export function Chip({ label, active = false, icon, onPress }: ChipProps) {
  const color = active ? Colors.light.white : Colors.light.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, active && styles.active, pressed && styles.pressed]}
    >
      {icon && <Ionicons name={icon} size={16} color={color} />}
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.light.backgroundSelected,
    backgroundColor: Colors.light.cardBackground,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.12)', // samma skugga som korten, så att knappen syns mot bakgrunden
  },

  active: { backgroundColor: Colors.light.blue, borderColor: Colors.light.blue },
  pressed: { opacity: 0.7 },
  label: { ...Typography.label },
});