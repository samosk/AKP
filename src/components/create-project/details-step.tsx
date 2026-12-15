import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

type DetailsStepProps = {
  name: string;
  budget: string;
  onNameChange: (value: string) => void;
  onBudgetChange: (value: string) => void;
  nameError?: string;
  budgetError?: string;
};

export function DetailsStep({
  name,
  budget,
  onNameChange,
  onBudgetChange,
  nameError,
  budgetError,
}: DetailsStepProps) {
  const [nameTouched, setNameTouched] = useState(false);
  const [budgetTouched, setBudgetTouched] = useState(false);
  const visibleNameError = nameTouched && nameError;
  const visibleBudgetError = budgetTouched && budgetError;

  return (
    <View style={styles.fields}>
      <View style={styles.field}>
        <ThemedText type="subheading">Namn</ThemedText>
        <TextInput
          accessibilityLabel="Projektnamn"
          placeholder="Namnge projektet"
          placeholderTextColor={Colors.light.textSecondary}
          value={name}
          onChangeText={onNameChange}
          onBlur={() => setNameTouched(true)}
          style={[styles.input, visibleNameError && styles.invalid]}
        />
        {visibleNameError && <ThemedText accessibilityRole="alert" style={styles.error}>{visibleNameError}</ThemedText>}
      </View>

      <View style={styles.field}>
        <ThemedText type="subheading">Budget (valfritt)</ThemedText>
        <TextInput
          accessibilityLabel="Budget i kr (valfritt)"
          placeholder="Skriv in budget"
          placeholderTextColor={Colors.light.textSecondary}
          inputMode="decimal"
          value={budget}
          onChangeText={onBudgetChange}
          onBlur={() => setBudgetTouched(true)}
          style={[styles.input, visibleBudgetError && styles.invalid]}
        />
        {visibleBudgetError && <ThemedText accessibilityRole="alert" style={styles.error}>{visibleBudgetError}</ThemedText>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fields: { width: '100%', maxWidth: 304, gap: Spacing.three },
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
