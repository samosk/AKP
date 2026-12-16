import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

type AddType = 'product' | 'service' | 'sale';

const options: readonly { type: AddType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { type: 'product', label: 'Produkt', icon: 'cube' },
  { type: 'service', label: 'Tjänst', icon: 'construct' },
  { type: 'sale', label: 'Försäljning', icon: 'pricetag' },
];

export type { AddType };

export function AddTypeStep({ onSelect }: { onSelect: (type: AddType) => void }) {
  const reduceMotion = useReducedMotion();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ThemedText type="title" accessibilityRole="header" style={styles.title}>
        Lägg till
      </ThemedText>
      {options.map(({ type, label, icon }) => (
        <Pressable
          key={type}
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => onSelect(type)}
          style={({ pressed }) => [
            styles.option,
            pressed && styles.pressed,
            pressed && !reduceMotion && styles.compressed,
          ]}
        >
          <Ionicons name={icon} size={24} color={Colors.light.white} accessible={false} aria-hidden />
          <Text style={styles.label}>{label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.one,
    paddingVertical: Spacing.four,
  },
  title: {
    textAlign: 'center',
  },
  option: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 10,
    backgroundColor: Colors.light.blue,
  },
  label: {
    flexShrink: 1,
    color: Colors.light.white,
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: { opacity: 0.8 },
  compressed: { transform: [{ scale: 0.98 }] },
});
