import { Colors, Spacing, Typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

// Samma utseende som inputfälten i "Lägg till rum" (FormField), med lupp och rensa-knapp
export function SearchField({ value, onChangeText, placeholder = 'Sök' }: SearchFieldProps) {
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.light.textSecondary}
        accessibilityLabel={placeholder}
        returnKeyType="search"
      />
      {value.length > 0 ? (
        <Pressable onPress={() => onChangeText('')} accessibilityRole="button" accessibilityLabel="Rensa sökningen" hitSlop={10}>
          <Ionicons name="close-circle" size={22} color={Colors.light.textSecondary} />
        </Pressable>
      ) : (
        <Ionicons name="search" size={22} color={Colors.light.titleText} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.light.backgroundSelected,
    backgroundColor: Colors.light.cardBackground,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.12)',
  },
  input: { flex: 1, paddingVertical: Spacing.one, color: Colors.light.text, fontSize: Typography.body.fontSize },
});