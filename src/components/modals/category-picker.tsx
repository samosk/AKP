import { CloseButton } from '@/components/buttons/close-button';
import { DynamicButton } from '@/components/buttons/dynamic-button';
import { ThemedText } from '@/components/themed-text';
import { BACKDROP_COLOR } from '@/components/ui/bottom-sheet';
import { Colors, Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

const colors = Colors.light;
const indicatorSpace = 12;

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
  const { height } = useWindowDimensions();
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const progress = useRef(new Animated.Value(0)).current;
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (visible) {
      setSearch('');
      setSelected(selectedCategory);
    }
  }, [visible, selectedCategory]);

  useEffect(() => {
    if (!visible || reduceMotion) {
      progress.setValue(visible ? 1 : 0);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [visible, progress, reduceMotion]);

  const query = normalize(search);
  const excluded = new Set(excludedCategories.map(normalize));
  const existing = excluded.has(query);
  const names = new Map<string, string>();
  for (const name of categories) {
    const key = normalize(name);
    if (key && !names.has(key) && !excluded.has(key)) names.set(key, name.trim());
  }
  const options = [...names.values()].filter(name => normalize(name).includes(query));
  const canCreate = query.length > 0 && !existing && !names.has(query);
  if (canCreate) options.unshift(search.trim());

  const selectedKey = normalize(selected);
  const canConfirm = !!selectedKey && !excluded.has(selectedKey) && !saving;

  function changeSearch(value: string) {
    setSearch(value);
    setSelected('');
    list.current?.scrollTo({ y: 0, animated: false });
  }

  function close() {
    if (!saving) onClose();
  }

  return (
    <Modal visible={visible} transparent presentationStyle="overFullScreen" onRequestClose={close}>
      <Animated.View style={[styles.overlay, { opacity: progress }]}>
        <KeyboardAvoidingView style={styles.center} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Animated.View
            style={[
              styles.modal,
              { transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] },
            ]}
          >
            <View style={styles.header}>
              <View style={styles.close}>
                <CloseButton onPress={close} />
              </View>
              <ThemedText type="heading" accessibilityRole="header" style={styles.title}>
                {title}
              </ThemedText>
            </View>

            <View style={styles.search}>
              <Ionicons name="search" size={20} color={colors.textSecondary} accessible={false} />
              <TextInput
                style={styles.input}
                value={search}
                onChangeText={changeSearch}
                placeholder="Sök eller skapa kategori"
                placeholderTextColor={colors.textSecondary}
                accessibilityLabel="Sök eller skapa kategori"
                editable={!saving}
                returnKeyType="done"
              />
              {search.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Rensa sökning"
                  disabled={saving}
                  hitSlop={10}
                  onPress={() => changeSearch('')}
                >
                  <Ionicons name="close-circle" size={22} color={colors.textSecondary} />
                </Pressable>
              )}
            </View>

            <ScrollView
              ref={list}
              style={[styles.categoryList, { height: Math.min(height * 0.4, 380) }]}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
            >
              {existing && (
                <ThemedText type="caption" accessibilityLiveRegion="polite">
                  Kategorin finns redan i rummet.
                </ThemedText>
              )}
              {options.map((name, index) => {
                const isNew = canCreate && index === 0;
                const isSelected = selectedKey === normalize(name);
                return (
                  <Pressable
                    key={normalize(name)}
                    disabled={saving}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected, disabled: saving }}
                    onPress={() => {
                      setSelected(name);
                      Keyboard.dismiss();
                    }}
                    style={({ pressed }) => [
                      styles.category,
                      isSelected && styles.selected,
                      pressed && styles.pressed,
                      pressed && !reduceMotion && styles.compressed,
                    ]}
                  >
                    {isNew && <Ionicons name="add" size={22} color={colors.blue} accessible={false} />}
                    <ThemedText type="subheading" style={styles.categoryText}>
                      {isNew ? `Skapa ”${name}”` : name}
                    </ThemedText>
                    {isSelected && <Ionicons name="checkmark-circle" size={24} color={colors.blue} accessible={false} />}
                  </Pressable>
                );
              })}
              {!existing && options.length === 0 && (
                <ThemedText type="caption">Inga fler förslag. Skriv ett namn för att skapa en kategori.</ThemedText>
              )}
            </ScrollView>

            {!!errorMessage && <ThemedText accessibilityRole="alert" style={styles.error}>{errorMessage}</ThemedText>}
            <DynamicButton
              label={saving ? 'Sparar...' : confirmLabel}
              disabled={!canConfirm}
              onPress={() => onSelect(selected.trim())}
            />
          </Animated.View>
        </KeyboardAvoidingView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: BACKDROP_COLOR, padding: Spacing.three },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modal: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '100%',
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  header: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 52 },
  close: { position: 'absolute', left: 0, top: -Spacing.two },
  title: { textAlign: 'center' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.backgroundSelected,
    backgroundColor: colors.cardBackground,
  },
  input: { flex: 1, minHeight: 44, paddingVertical: Spacing.two, color: colors.text, fontSize: 16 },
  // Låt indikatorn ligga i marginalen så korten linjerar med sökfältet och knappen.
  categoryList: { flexGrow: 0, flexShrink: 1, marginRight: -indicatorSpace },
  listContent: { paddingRight: indicatorSpace, gap: Spacing.two },
  category: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 10,
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.backgroundSelected,
  },
  categoryText: { flex: 1, color: colors.titleText },
  selected: { backgroundColor: '#E8F7FE', borderColor: colors.blue },
  pressed: { opacity: 0.75 },
  compressed: { transform: [{ scale: 0.98 }] },
  error: { color: '#B42318' },
});
