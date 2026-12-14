import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

export type SelectOption = { value: string; label: string };

type SelectFieldProps = {
  label: string;
  value: string | null;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
};

// Rullista som fälls ut direkt under fältet. Ingen fast bredd, fyller Screen som övriga komponenter.
export function SelectField({ label, value, options, onChange, placeholder = 'Välj' }: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <View style={styles.container}>
      <ThemedText type="body">{label}</ThemedText>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((current) => !current)}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}
      >
        <ThemedText type="body" themeColor={selected ? 'text' : 'textSecondary'} style={styles.value}>
          {selected?.label ?? placeholder}
        </ThemedText>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.light.titleText} />
      </Pressable>

      {open && (
        <View style={styles.list}>
          {options.map((option) => (
            <Pressable
              key={option.value}
              accessibilityRole="menuitem"
              accessibilityState={{ selected: option.value === value }}
              onPress={() => {
                onChange(option.value);
                setOpen(false);
              }}
              style={({ pressed }) => [styles.option, pressed && styles.pressed]}
            >
              <ThemedText type={option.value === value ? 'label' : 'body'}>{option.label}</ThemedText>
              {option.value === value && <Ionicons name="checkmark" size={18} color={Colors.light.titleText} />}
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.one },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.light.backgroundSelected,
    backgroundColor: Colors.light.cardBackground,
  },
  value: { flex: 1 },
  list: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.light.backgroundSelected,
    backgroundColor: Colors.light.cardBackground,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  pressed: { opacity: 0.65 },
});