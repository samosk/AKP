import { DynamicButton } from '@/components/buttons/dynamic-button';
import { ThemedText } from '@/components/themed-text';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Chip } from '@/components/ui/chip';
import { Spacing } from '@/constants/theme';
import {
	STATUS_OPTIONS,
	TYPE_OPTIONS,
	countActiveFilters,
	emptyFilters,
	toggleValue,
	type FilterOption,
	type Filters,
	type SearchOptions,
} from '@/lib/search';
import { Pressable, StyleSheet, View } from 'react-native';

type FilterSheetProps = {
  visible: boolean;
  onClose: () => void;
  filters: Filters;
  onChange: (filters: Filters) => void;
  options: SearchOptions;
  resultCount: number;
};

function ChipGroup({
  title,
  hint,
  options,
  selected,
  onToggle,
}: {
  title: string;
  hint?: string;
  options: FilterOption[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  if (options.length === 0) return null;

  return (
    <View style={styles.group}>
      <ThemedText type="subheading">{title}</ThemedText>
      {hint && <ThemedText type="caption">{hint}</ThemedText>}
      <View style={styles.chips}>
        {options.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            active={selected.includes(option.value)}
            onPress={() => onToggle(option.value)}
          />
        ))}
      </View>
    </View>
  );
}

// Ändringarna gäller direkt, så det finns ingen "Använd"-knapp, bara "Visa resultat"
export function FilterSheet({ visible, onClose, filters, onChange, options, resultCount }: FilterSheetProps) {
  const hasFilters = countActiveFilters(filters) > 0;
  const set = (key: keyof Filters) => (value: string) =>
    onChange({ ...filters, [key]: toggleValue(filters[key], value) });

  return (
    <BottomSheet
      visible={visible}
      title="Filtrera"
      onClose={onClose}
      footer={
        <>
          {hasFilters && (
            <Pressable onPress={() => onChange(emptyFilters)} accessibilityRole="button" style={styles.clear}>
              <ThemedText type="label">Rensa alla filter</ThemedText>
            </Pressable>
          )}
          <DynamicButton label={`Visa ${resultCount} resultat`} onPress={onClose} />
        </>
      }
    >
      <ChipGroup title="Typ" options={TYPE_OPTIONS} selected={filters.types} onToggle={set('types')} />
      <ChipGroup
        title="Status"
        hint="Favorit och köpt gäller produkter. Planerad och färdigt gäller tjänster."
        options={STATUS_OPTIONS}
        selected={filters.statuses}
        onToggle={set('statuses')}
      />
      <ChipGroup title="Våning" options={options.floors} selected={filters.floors} onToggle={set('floors')} />
      <ChipGroup title="Rum" options={options.rooms} selected={filters.rooms} onToggle={set('rooms')} />
      <ChipGroup
        title="Kategori"
        options={options.categories}
        selected={filters.categories}
        onToggle={set('categories')}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  clear: { alignSelf: 'center', paddingVertical: Spacing.one },
});