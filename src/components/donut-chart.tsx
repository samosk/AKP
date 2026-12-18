import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { useState } from 'react';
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
  size?: number; // största diametern, den blir mindre på smala skärmar
  thickness?: number;
  showLegend?: boolean;
};

const GAP = 2; // luft mellan delarna, så att de syns åt utan färg
const LEGEND_ITEM_HEIGHT = 32; // två rader caption (lineHeight 16 var)
const MIN_RING = 110;

const formatKr = (value: number) => `${Math.round(value).toLocaleString('sv-SE')} kr`;

function LegendItem({ segment }: { segment: DonutSegment }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: segment.color }]} />
      <View style={styles.legendText}>
        <ThemedText type="caption" themeColor="text" numberOfLines={1}>
          {segment.label}
        </ThemedText>
        <ThemedText type="caption" numberOfLines={1}>
          {formatKr(segment.value)}
        </ThemedText>
      </View>
    </View>
  );
}

/**
 * Ringen ligger uppe till vänster. De första förklaringarna får plats bredvid den,
 * resten fyller på under i två kolumner, där den vänstra ligger rakt under ringen.
 */
export function DonutChart({ segments, size = 160, thickness = 32, showLegend = true }: DonutChartProps) {
  const [width, setWidth] = useState(0);

  // Ringen krymper om kortet är smalt, så att förklaringen får plats bredvid
  const ringSize = width > 0 ? Math.max(MIN_RING, Math.min(size, Math.round(width * 0.48))) : size;
  const ringThickness = thickness * (ringSize / size);

  const visible = segments.filter((segment) => segment.value > 0);
  const total = visible.reduce((sum, segment) => sum + segment.value, 0);

  const radius = (ringSize - ringThickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const gap = visible.length > 1 ? GAP : 0;

  let offset = 0;
  const arcs = visible.map((segment) => {
    const length = (segment.value / total) * circumference;
    const arc = { ...segment, dash: Math.max(length - gap, 0), offset };
    offset += length;
    return arc;
  });

  // Hur många förklaringar som ryms bredvid ringen, resten hamnar under
  const besideCount = Math.max(1, Math.floor((ringSize + Spacing.two) / (LEGEND_ITEM_HEIGHT + Spacing.two)));
  const beside = segments.slice(0, besideCount);
  const belowRows: DonutSegment[][] = [];
  for (let i = besideCount; i < segments.length; i += 2) belowRows.push(segments.slice(i, i + 2));

  const description =
    visible.length > 0
      ? `Fördelning: ${visible.map((s) => `${s.label} ${formatKr(s.value)}`).join(', ')}`
      : 'Ingen fördelning att visa ännu';

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={description}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <View style={styles.top}>
        <Svg width={ringSize} height={ringSize}>
          {/* Startar kl. 12 och går medsols */}
          <G rotation={-90} origin={`${ringSize / 2}, ${ringSize / 2}`}>
            {/* Grå ring när det inte finns något att visa */}
            {total === 0 && (
              <Circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                stroke={colors.backgroundSelected}
                strokeWidth={ringThickness}
                fill="none"
              />
            )}
            {arcs.map((arc) => (
              <Circle
                key={arc.key}
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                stroke={arc.color}
                strokeWidth={ringThickness}
                strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
                strokeDashoffset={-arc.offset}
                fill="none"
              />
            ))}
          </G>
        </Svg>

        {showLegend && (
          <View style={styles.besideLegend}>
            {beside.map((segment) => (
              <LegendItem key={segment.key} segment={segment} />
            ))}
          </View>
        )}
      </View>

      {showLegend &&
        belowRows.map((row) => (
          <View key={row[0].key} style={styles.belowRow}>
            {/* Vänster kolumn är lika bred som ringen, så att den linjerar med den */}
            <View style={{ width: ringSize }}>
              <LegendItem segment={row[0]} />
            </View>
            <View style={styles.flex}>{row[1] && <LegendItem segment={row[1]} />}</View>
          </View>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.two },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.three },
  besideLegend: { flex: 1, alignSelf: 'stretch', justifyContent: 'center', gap: Spacing.two },
  belowRow: { flexDirection: 'row', gap: Spacing.three },
  flex: { flex: 1 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  legendText: { flex: 1 },
  swatch: { width: 14, height: 14, borderRadius: 3 },
});