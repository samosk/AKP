import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

const colors = Colors.light;

export type DonutSegment = {
  key: string;
  label: string;
  value: number;
  color: string; // använd samma färg på tillhörande kort, t.ex. via accentColor
};

type DonutChartProps = {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  showLegend?: boolean;
};

const GAP = 2; // luft mellan delarna, så att de syns åt utan färg

const formatKr = (value: number) => `${Math.round(value).toLocaleString('sv-SE')} kr`;

export function DonutChart({ segments, size = 160, thickness = 32, showLegend = true }: DonutChartProps) {
  const visible = segments.filter((segment) => segment.value > 0);
  const total = visible.reduce((sum, segment) => sum + segment.value, 0);

  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const gap = visible.length > 1 ? GAP : 0;

  let offset = 0;
  const arcs = visible.map((segment) => {
    const length = (segment.value / total) * circumference;
    const arc = { ...segment, dash: Math.max(length - gap, 0), offset };
    offset += length;
    return arc;
  });

  const description =
    visible.length > 0
      ? `Fördelning: ${visible.map((s) => `${s.label} ${formatKr(s.value)}`).join(', ')}`
      : 'Ingen fördelning att visa ännu';

  return (
    <View style={styles.row} accessible accessibilityLabel={description}>
      <Svg width={size} height={size}>
        {/* Startar kl. 12 och går medsols */}
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          {/* Grå ring när det inte finns något att visa */}
          {total === 0 && (
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={colors.backgroundSelected}
              strokeWidth={thickness}
              fill="none"
            />
          )}
          {arcs.map((arc) => (
            <Circle
              key={arc.key}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={arc.color}
              strokeWidth={thickness}
              strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
              strokeDashoffset={-arc.offset}
              fill="none"
            />
          ))}
        </G>
      </Svg>

      {showLegend && (
        <View style={styles.legend}>
          {segments.map((segment) => (
            <View key={segment.key} style={styles.legendItem}>
              <View style={[styles.swatch, { backgroundColor: segment.color }]} />
              <View style={styles.legendText}>
                <ThemedText type="caption" themeColor="text" numberOfLines={1}>
                  {segment.label}
                </ThemedText>
                <ThemedText type="caption">{formatKr(segment.value)}</ThemedText>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  legend: { flex: 1, gap: Spacing.two },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  legendText: { flex: 1 },
  swatch: { width: 14, height: 14, borderRadius: 3 },
});