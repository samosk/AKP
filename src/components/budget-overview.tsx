import { BudgetCard } from '@/components/cards/budget-card';
import { DonutChart, type DonutSegment } from '@/components/donut-chart';
import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing, chartColor } from '@/constants/theme';
import { sumParts, type BudgetPart } from '@/lib/budget';
import { StyleSheet, View } from 'react-native';

const colors = Colors.light;

const formatKr = (value: number) => `${Math.round(value).toLocaleString('sv-SE')} kr`;

type BudgetOverviewProps = {
  scope: 'project' | 'room';
  budget: number | null;
  sold?: number;
  parts: BudgetPart[]; // rum i ett projekt, kategorier i ett rum
  onPartPress?: (part: BudgetPart) => void;
};

export function BudgetOverview({ scope, budget, sold = 0, parts, onPartPress }: BudgetOverviewProps) {
  const total = sumParts(parts);

  // Färgen följer med delens plats i listan, så att diagram och kort alltid matchar
  const colored = parts.map((part, index) => ({ ...part, color: chartColor(index) }));

  const segments: DonutSegment[] = colored.map((part) => ({
    key: part.id,
    label: part.name,
    value: part.spent,
    color: part.color,
  }));

  const remaining = budget ? budget + sold - total.spent : 0;
  if (remaining > 0) {
    segments.push({
      key: 'remaining',
      label: 'Återstående budget',
      value: remaining,
      color: colors.backgroundSelected, // grå, så att den inte förväxlas med orange "spenderat"
    });
  }

  return (
    <>
      <BudgetCard hideHeader scope={scope} budget={budget} spent={total.spent} planned={total.planned} sold={sold} />

      <View style={styles.card}>
        <DonutChart segments={segments} />
      </View>

      <ThemedText type="heading">{scope === 'project' ? 'Rum' : 'Kategorier'}</ThemedText>

      {colored.map((part) =>
        scope === 'project' ? (
          <BudgetCard
            key={part.id}
            scope="room"
            title={part.name}
            accentColor={part.color}
            budget={part.budget ?? null}
            spent={part.spent}
            planned={part.planned}
            sold={part.sold}
            onPress={onPartPress ? () => onPartPress(part) : undefined}
          />
        ) : (
          <CategoryRow key={part.id} part={part} color={part.color} />
        ),
      )}
    </>
  );
}

// Kategorier har ingen egen budget, så de får en enklare rad utan stapel
function CategoryRow({ part, color }: { part: BudgetPart; color: string }) {
  return (
    <View
      style={[styles.card, styles.row, { borderLeftWidth: 8, borderLeftColor: color }]}
      accessible
      accessibilityLabel={`${part.name}. Spenderat ${formatKr(part.spent)}. Estimerat ${formatKr(part.planned)}`}
    >
      <ThemedText type="label" style={styles.rowName} numberOfLines={1}>
        {part.name}
      </ThemedText>
      <View style={styles.amounts}>
        <ThemedText type="label">{formatKr(part.spent)}</ThemedText>
        {part.planned > 0 && <ThemedText type="caption">Estimerat {formatKr(part.planned)}</ThemedText>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.three,
    backgroundColor: colors.white,
    borderRadius: 8,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.12)',
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
  rowName: { flex: 1 },
  amounts: { alignItems: 'flex-end' },
});
