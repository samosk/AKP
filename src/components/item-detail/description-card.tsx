import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

type DescriptionCardProps = {
  value: string;
  chips: string[]; // t.ex. "Butik: Bauhaus"
  onSave: (text: string) => Promise<void>;
};

export function DescriptionCard({ value, chips, onSave }: DescriptionCardProps) {
  const [text, setText] = useState(value);
  const [error, setError] = useState('');

  // Om sidan laddas om med ny text visar vi den
  useEffect(() => setText(value), [value]);

  // Sparas när man lämnar fältet, så att man slipper en egen spara-knapp
  async function save() {
    if (text === value) return;
    try {
      await onSave(text);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kunde inte spara beskrivningen.');
    }
  }

  return (
    <Card>
      <ThemedText type="label">Beskrivning</ThemedText>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        onBlur={save}
        multiline
        textAlignVertical="top"
        placeholder="Skriv en beskrivning... Mått, material eller egna anteckningar."
        placeholderTextColor={Colors.light.textSecondary}
        accessibilityLabel="Beskrivning"
      />
      {!!error && (
        <ThemedText type="caption" accessibilityRole="alert" style={styles.error}>
          {error}
        </ThemedText>
      )}
      {chips.length > 0 && (
        <View style={styles.chips}>
          {chips.map((chip) => (
            <View key={chip} style={styles.chip}>
              <ThemedText type="caption" themeColor="text">
                {chip}
              </ThemedText>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 120,
    padding: Spacing.three,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.light.backgroundSelected,
    backgroundColor: Colors.light.backgroundElement,
    color: Colors.light.text,
    fontSize: Typography.body.fontSize,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
    borderRadius: 999,
    backgroundColor: Colors.light.pink,
  },
  error: { color: Colors.light.orange },
});