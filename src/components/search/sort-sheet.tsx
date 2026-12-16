import { ThemedText } from '@/components/themed-text';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Colors, Spacing } from '@/constants/theme';
import { SORT_OPTIONS, type SortKey } from '@/lib/search';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

type SortSheetProps = {
  visible: boolean;
  onClose: () => void;
  value: SortKey;
  onChange: (value: SortKey) => void;
};

export function SortSheet({ visible, onClose, value, onChange }: SortSheetProps) {
  return (
    <BottomSheet visible={visible} title="Sortera" onClose={onClose}>
      {SORT_OPTIONS.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => {
              onChange(option.value);
              onClose();
            }}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <ThemedText type={selected ? 'label' : 'body'}>{option.label}</ThemedText>
            {selected && <Ionicons name="checkmark" size={20} color={Colors.light.titleText} />}
          </Pressable>
        );
      })}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
  },
  pressed: { opacity: 0.65 },
});