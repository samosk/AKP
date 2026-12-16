import { useState } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
} from 'react-native';

import { getPredefinedCategories } from '@/constants/predefined-categories';
import { Colors, Spacing } from '@/constants/theme';

import { CategoryPicker } from './category-picker';

const colors = Colors.light;

export type SelectCategoryModalProps = {
  roomType?: string;
  selectedCategory?: string;
  existingCategories?: string[];
  predefinedCategories?: string[];
  onSelect: (category: string) => void;
};

export function SelectCategoryModal({
  roomType = 'övrigt',
  selectedCategory = '',
  existingCategories = [],
  predefinedCategories,
  onSelect,
}: SelectCategoryModalProps) {
  const [visible, setVisible] = useState(false);

  const suggestions =
    predefinedCategories ??
    getPredefinedCategories(roomType);

  const categories = [
    ...existingCategories,
    ...suggestions,
    ...(selectedCategory ? [selectedCategory] : []),
  ];

  function handleSelect(category: string) {
    onSelect(category);
    setVisible(false);
  }

  return (
    <>
      <Pressable
        style={styles.field}
        onPress={() => setVisible(true)}
        accessibilityRole="button"
        accessibilityLabel="Välj kategori"
      >
        <Text
          style={[
            styles.label,
            !selectedCategory && styles.placeholder,
          ]}
        >
          {selectedCategory || 'Välj kategori'}
        </Text>

        <Text style={styles.arrow}>›</Text>
      </Pressable>

      <CategoryPicker
        visible={visible}
        title="Välj kategori"
        categories={categories}
        selectedCategory={selectedCategory}
        confirmLabel="Välj"
        onClose={() => setVisible(false)}
        onSelect={handleSelect}
      />
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.cardBackground,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.backgroundSelected,
    padding: Spacing.two,
    paddingHorizontal: 12,
  },

  label: {
    flex: 1,
    fontSize: 14,
    color: colors.titleText,
  },

  placeholder: {
    color: colors.textSecondary,
  },

  arrow: {
    fontSize: 24,
    color: colors.titleText,
  },
});