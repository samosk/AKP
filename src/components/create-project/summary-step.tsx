import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

type SummaryStepProps = {
  name: string;
  type: string;
  floors: readonly { is_basement: boolean }[];
  budget: number | null;
  style?: StyleProp<ViewStyle>;
};

const budgetFormatter = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 2 });

export function SummaryStep({ name, type, floors, budget, style }: SummaryStepProps) {
  const basementCount = floors.filter((floor) => floor.is_basement).length;
  const aboveGround = floors.length - basementCount;
  const aboveGroundLabel = `${aboveGround} ${aboveGround === 1 ? 'våning' : 'våningar'}`;

  const floorParts = [];
  if (aboveGround > 0) {
    floorParts.push(aboveGroundLabel);
  }
  if (basementCount > 0) floorParts.push(basementCount === 1 ? '1 källare' : `${basementCount} källarplan`);

  const rows = [
    { label: 'Projekttyp', value: type },
    { label: 'Våningar', value: floorParts.join(' och ') || 'Inga våningar', muted: floors.length === 0 },
    {
      label: 'Budget',
      value: budget === null ? 'Ingen budget angiven' : `${budgetFormatter.format(budget)} kr`,
      muted: budget === null,
    },
  ];

  return (
    <View style={[styles.card, style]}>
      <View style={styles.header}>
        <ThemedText type="caption">Projektnamn</ThemedText>
        <ThemedText type="heading" accessibilityRole="header">{name}</ThemedText>
      </View>

      <View style={styles.details}>
        {rows.map(({ label, value, muted }, index) => (
          <View key={label} style={[styles.row, index > 0 && styles.divider]}>
            <ThemedText style={styles.label}>{label}</ThemedText>
            <ThemedText type="subheading" style={[styles.value, muted && styles.mutedValue]}>
              {value}
            </ThemedText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.light.backgroundSelected,
    backgroundColor: Colors.light.cardBackground,
    boxShadow: '0px 4px 14px rgba(10, 15, 47, 0.06)',
  },
  header: {
    gap: Spacing.half,
    padding: Spacing.three,
    borderTopLeftRadius: 19,
    borderTopRightRadius: 19,
    backgroundColor: '#f0f8fc',
    borderBottomWidth: 1,
    borderBottomColor: '#e4eff5',
  },
  details: { paddingHorizontal: Spacing.three },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  divider: { borderTopWidth: 1, borderTopColor: Colors.light.backgroundElement },
  label: { flexBasis: '29%', color: '#555b6b' },
  value: { flex: 1, textAlign: 'right' },
  mutedValue: { color: '#555b6b', fontWeight: '400' },
});
