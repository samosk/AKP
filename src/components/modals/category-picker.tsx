import { Colors, Spacing } from '@/constants/theme';
import { useEffect, useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

const colors = Colors.light;

export type CategoryPickerProps = {
  visible: boolean;
  title: string;
  categories: string[];
  excludedCategories?: string[];
  selectedCategory?: string;
  confirmLabel?: string;
  saving?: boolean;
  errorMessage?: string;
  onClose: () => void;
  onSelect: (category: string) => void;
};

function normalize(name: string) {
  return name.trim().toLowerCase();
}

export function CategoryPicker({
  visible,
  title,
  categories,
  excludedCategories = [],
  selectedCategory = '',
  confirmLabel = 'Spara',
  saving = false,
  errorMessage,
  onClose,
  onSelect,
}: CategoryPickerProps) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('');

  useEffect(() => {
    if (visible) {
      setSearch('');
      setSelected(selectedCategory);
    }
  }, [visible, selectedCategory]);

  const uniqueCategories = categories.filter(
    (name, index) =>
      categories.findIndex(
        category => normalize(category) === normalize(name)
      ) === index
  );

  const availableCategories = uniqueCategories.filter(
    category =>
      !excludedCategories.some(
        name => normalize(name) === normalize(category)
      ) &&
      normalize(category).includes(normalize(search))
  );

  const canCreate =
    search.trim().length > 0 &&
    ![...categories, ...excludedCategories].some(
      category => normalize(category) === normalize(search)
    );

  const canConfirm =
    selected.trim().length > 0 &&
    !excludedCategories.some(
      name => normalize(name) === normalize(selected)
    ) &&
    !saving;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={() => {
        if (!saving) onClose();
      }}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.modal}>
          <Text style={styles.title}>{title}</Text>

          <Text style={styles.subtitle}>
            Välj en kategori eller skapa en egen.
          </Text>

          <TextInput
            style={styles.input}
            value={search}
            onChangeText={value => {
              setSearch(value);
              setSelected('');
            }}
            placeholder="Sök eller ange kategorinamn..."
            placeholderTextColor={colors.textSecondary}
            accessibilityLabel="Sök kategori"
            editable={!saving}
          />

          <ScrollView
            style={styles.categoryList}
            keyboardShouldPersistTaps="handled"
          >
            {availableCategories.map(category => (
              <Pressable
                key={category}
                disabled={saving}
                accessibilityRole="button"
                accessibilityState={{
                  selected: normalize(selected) === normalize(category),
                }}
                onPress={() => setSelected(category)}
                style={[
                  styles.category,
                  normalize(selected) === normalize(category) &&
                    styles.selected,
                ]}
              >
                <Text style={styles.categoryText}>
                  {category}
                </Text>

                {normalize(selected) === normalize(category) && (
                  <Text style={styles.check}>✓</Text>
                )}
              </Pressable>
            ))}

            {canCreate && (
              <Pressable
                disabled={saving}
                accessibilityRole="button"
                onPress={() => setSelected(search.trim())}
                style={[
                  styles.category,
                  selected === search.trim() && styles.selected,
                ]}
              >
                <Text style={styles.createText}>
                  + Skapa "{search.trim()}"
                </Text>

                {selected === search.trim() && (
                  <Text style={styles.check}>✓</Text>
                )}
              </Pressable>
            )}

            {availableCategories.length === 0 && !canCreate && (
              <Text style={styles.subtitle}>
                Inga tillgängliga kategorier
              </Text>
            )}
          </ScrollView>

          {!!errorMessage && (
            <Text style={styles.error}>
              {errorMessage}
            </Text>
          )}

          <View style={styles.actions}>
            <Pressable
              style={styles.cancelButton}
              onPress={onClose}
              disabled={saving}
              accessibilityRole="button"
            >
              <Text style={styles.cancelText}>
                Avbryt
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.saveButton,
                !canConfirm && styles.disabled,
              ]}
              disabled={!canConfirm}
              onPress={() => onSelect(selected.trim())}
              accessibilityRole="button"
            >
              <Text style={styles.saveText}>
                {saving ? 'Sparar...' : confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    padding: Spacing.four,
  },

  modal: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.three,
    maxHeight: '80%',
  },

  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.titleText,
  },

  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },

  input: {
    backgroundColor: colors.backgroundElement,
    borderRadius: 8,
    padding: Spacing.three,
    fontSize: 16,
    color: colors.text,
  },

  categoryList: {
    flexGrow: 0,
    flexShrink: 1,
    maxHeight: 240,
  },

  category: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.backgroundElement,
    borderRadius: 8,
    padding: Spacing.three,
    marginBottom: Spacing.two,
    borderWidth: 1,
    borderColor: 'transparent',
  },

  selected: {
    backgroundColor: colors.backgroundSelected,
    borderColor: colors.blue,
  },

  categoryText: {
    flex: 1,
    fontSize: 14,
    color: colors.titleText,
  },

  check: {
    fontSize: 18,
    color: colors.blue,
  },

  createText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.blue,
  },

  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },

  cancelButton: {
    flex: 1,
    padding: Spacing.three,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.blue,
    alignItems: 'center',
  },

  saveButton: {
    flex: 1,
    padding: Spacing.three,
    borderRadius: 8,
    backgroundColor: colors.blue,
    alignItems: 'center',
  },

  cancelText: {
    color: colors.blue,
    fontWeight: '600',
  },

  saveText: {
    color: colors.white,
    fontWeight: '600',
  },

  disabled: {
    opacity: 0.5,
  },

  error: {
    fontSize: 14,
    color: '#FF3B30',
  },
});