import { Colors, Spacing } from '@/constants/theme';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';

const colors = Colors.light;

export type BudgetCardProps = {
  scope: 'project' | 'room';
  budget: number | null; // både projects.budget och rooms.budget kan vara tomma
  spent: number; // köpta produkter + färdiga tjänster
  planned: number; // favoritprodukter + planerade tjänster
  sold?: number; // sålda saker, ökar det man har att röra sig med
  onPress?: () => void;
};

// Alla färger och namn på ett ställe, så att paletten är lätt att byta
const segmentStyles = {
  sold: { label: 'Sålt', color: colors.green, striped: false },
  spent: { label: 'Spenderat', color: colors.orange, striped: false },
  planned: { label: 'Estimerat', color: colors.orange, striped: true },
  remaining: { label: 'Kvar', color: colors.pink, striped: false },
  over: { label: 'Över budget', color: colors.blue, striped: false },
  overPlanned: { label: 'Estimerat över budget', color: colors.blue, striped: true },
} as const;

type SegmentKind = keyof typeof segmentStyles;

const formatKr = (value: number) => `${Math.round(value).toLocaleString('sv-SE')} kr`;

/**
 * Delar upp stapeln. Ordning: sålt | spenderat | estimerat | kvar | (budgetgräns) | över budget.
 * Budgeten börjar efter det sålda och slutar vid sin gräns. Allt över gränsen blir blått.
 */
function getSegments(budget: number, spent: number, planned: number, sold: number) {
  const spentWithin = Math.min(spent, budget);
  const spentOver = Math.max(spent - budget, 0);
  const plannedWithin = Math.min(planned, Math.max(budget - spent, 0));
  const plannedOver = planned - plannedWithin;
  const remaining = budget - spentWithin - plannedWithin;

  const before: [SegmentKind, number][] = [['sold', sold], ['spent', spentWithin], ['planned', plannedWithin], ['remaining', remaining]];
  const after: [SegmentKind, number][] = [['over', spentOver], ['overPlanned', plannedOver]];

  return {
    before: before.filter(([, value]) => value > 0),
    after: after.filter(([, value]) => value > 0),
  };
}

/**
 * Fill är en separat komponent, så att vi kan använda Svg för de
 * diagonala strecken utan att hela kortet blir en SVG.
 * Just nu är det bara stående streck som ska bytas ut senare. 
 */  
function Fill({ kind }: { kind: SegmentKind }) {
  const { color, striped } = segmentStyles[kind];

  if (!striped) {
    return (
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: color },
        ]}
      />
    );
  }

  return (
    <Svg
      width="100%"
      height="100%"
      style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
    >
      <Defs>
        <Pattern
          id="stripes"
  		  patternUnits="userSpaceOnUse"
  		  width={8}
  		  height={8}
  		  patternTransform="translate(0, 0) rotate(0)" // kraschar om man byter till -45
        >
          <Rect width={8} height={8} fill={colors.pink} />
  		  <Rect width={4} height={8} fill={color} />
        </Pattern>
      </Defs>

      {/* Rosa bas */}
      <Rect
        width="100%"
        height="100%"
        fill={colors.pink}
      />

      {/* Diagonala färgade streck */}
      <Rect
        width="100%"
        height="100%"
        fill="url(#stripes)"
      />
    </Svg>
  );
}

export function BudgetCard({ scope, budget, spent, planned, sold = 0, onPress }: BudgetCardProps) {
  const title = scope === 'project' ? 'Projektbudget' : 'Rumsbudget';
  const hasBudget = budget !== null && budget > 0;

  const remaining = hasBudget ? budget + sold - spent : 0;
  const percent = hasBudget ? Math.round((Math.max(spent - sold, 0) / budget) * 100) : 0;
  const segments = hasBudget ? getSegments(budget, spent, planned, sold) : null;
  const usedKinds = segments ? [...segments.before, ...segments.after].map(([kind]) => kind) : [];

  const remainingText =
    remaining >= 0 ? `${formatKr(remaining)} kvar` : `${formatKr(-remaining)} över budget`;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'summary'}
      accessibilityLabel={
        hasBudget
          ? `${title}. Spenderat ${formatKr(spent)} av ${formatKr(budget)}. Estimerat ${formatKr(planned)}. Sålt ${formatKr(sold)}. ${remainingText}`
          : `${title}. Spenderat ${formatKr(spent)}. Ingen budget angiven`
      }
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.header}>
        <Text style={styles.label}>{title}</Text>
        {onPress && <MaterialCommunityIcons name="chevron-right" size={24} color={colors.titleText} />}
      </View>

      <Text style={styles.spent}>{formatKr(spent)}</Text>
      <Text style={styles.muted}>{hasBudget ? `av ${formatKr(budget)}` : 'Ingen budget angiven'}</Text>

      {segments && (
        <>
          <View style={styles.bar}>
            {segments.before.map(([kind, value], index) => (
              <View key={kind} style={[styles.segment, { flexGrow: value }, index > 0 && styles.gap]}>
                <Fill kind={kind} />
              </View>
            ))}
            {segments.after.length > 0 && <View style={styles.limit} />}
            {segments.after.map(([kind, value]) => (
              <View key={kind} style={[styles.segment, { flexGrow: value }, styles.gap]}>
                <Fill kind={kind} />
              </View>
            ))}
          </View>

          <View style={styles.footer}>
            <Text style={styles.muted}>{percent}% av budgeten</Text>
            <Text style={styles.muted}>{remainingText}</Text>
          </View>

          {/* Förklaring, så att inget hänger på att man skiljer färger åt */}
          <View style={styles.legend}>
            {usedKinds.map((kind) => (
              <View key={kind} style={styles.legendItem}>
                <View style={styles.swatch}>
                  <Fill kind={kind} />
                </View>
                <Text style={styles.muted}>{segmentStyles[kind].label}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.three,
    gap: Spacing.one,
    backgroundColor: colors.white,
    borderRadius: 10,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.12)',
  },
  pressed: { opacity: 0.7 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 14, color: colors.titleText },
  spent: { fontSize: 24, fontWeight: '700', color: colors.titleText },
  muted: { fontSize: 12, color: colors.textSecondary },
  bar: { flexDirection: 'row', height: 14, marginTop: Spacing.one },
  segment: { flexBasis: 0, minWidth: 4, borderRadius: 10, overflow: 'hidden' },
  gap: { marginLeft: 2 },
  limit: { width: 3, marginLeft: 2, borderRadius: 2, backgroundColor: colors.titleText },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.three, rowGap: Spacing.one, marginTop: Spacing.one },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  swatch: { width: 12, height: 12, borderRadius: 3, overflow: 'hidden' },
});