import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

const projectTypes = ['Hus', 'Lägenhet', 'Fritidshus', 'Radhus', 'Garage', 'Tomt'] as const;
export type ProjectType = (typeof projectTypes)[number] | 'Övrig';

type TypeStepProps = {
  selected: ProjectType | null;
  customType: string;
  onSelect: (type: ProjectType) => void;
  onCustomTypeChange: (value: string) => void;
  error?: string;
};

export function TypeStep({ selected, customType, onSelect, onCustomTypeChange, error }: TypeStepProps) {
  const [customTypeTouched, setCustomTypeTouched] = useState(false);
  const visibleError = customTypeTouched && error;

  return (
    <View style={styles.content}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Projekttyp" style={styles.grid}>
        {projectTypes.map((type) => (
          <Pressable
            key={type}
            accessibilityRole="radio"
            aria-checked={selected === type}
            onPress={() => {
              Keyboard.dismiss();
              onSelect(type);
            }}
            style={({ pressed }) => [
              styles.surface,
              styles.option,
              selected === type && styles.selected,
              pressed && styles.pressed,
            ]}
          >
            <ThemedText style={styles.optionText}>{type}</ThemedText>
          </Pressable>
        ))}
      </View>

      <View style={styles.field}>
        <TextInput
          accessibilityLabel="Egen projekttyp"
          placeholder="Skriv in övrig typ"
          placeholderTextColor={Colors.light.textSecondary}
          value={selected === 'Övrig' ? customType : ''}
          onChangeText={(value) => {
            onCustomTypeChange(value);
            onSelect('Övrig');
          }}
          onBlur={() => setCustomTypeTouched(true)}
          style={[styles.input, visibleError && styles.invalid]}
        />
        {visibleError && <ThemedText accessibilityRole="alert" style={styles.error}>{visibleError}</ThemedText>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 304, gap: Spacing.four },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.four,
  },
  option: {
    width: '45.5%',
    minHeight: 84,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.two,
  },
  surface: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#efeff0',
    backgroundColor: Colors.light.cardBackground,
    boxShadow: '0px 2px 3px rgba(0, 0, 0, 0.13)',
  },
  selected: { borderColor: Colors.light.blue, backgroundColor: '#eaf7fd' },
  pressed: { opacity: 0.7 },
  optionText: { textAlign: 'center', fontSize: 16 },
  field: { gap: Spacing.two },
  input: {
    minHeight: 50,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: Colors.light.backgroundSelected,
    backgroundColor: Colors.light.cardBackground,
    color: Colors.light.text,
    fontSize: 16,
  },
  invalid: { borderColor: '#b42318' },
  error: { color: '#b42318' },
});
