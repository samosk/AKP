import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

type FormFieldProps = TextInputProps & {
  label: string;
  error?: string;
  /** För att lägga fält bredvid varandra: containerStyle={{ flex: 1 }} i en rad. */
  containerStyle?: StyleProp<ViewStyle>;
};

// Ingen fast bredd: fältet fyller den yta Screen ger det (och följer därmed MaxContentWidth).
export function FormField({ label, error, containerStyle, style, ...inputProps }: FormFieldProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      <ThemedText type="body">{label}</ThemedText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={Colors.light.textSecondary}
        style={[styles.input, error ? styles.inputError : null, style]}
        {...inputProps}
      />
      {error && (
        <ThemedText type="caption" style={styles.error}>
          {error}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.one },
  input: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.light.backgroundSelected,
    backgroundColor: Colors.light.cardBackground,
    color: Colors.light.text,
    fontSize: 14,
  },
  inputError: { borderColor: Colors.light.orange },
  error: { color: Colors.light.orange },
});