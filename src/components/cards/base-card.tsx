import { Colors, Spacing } from '@/constants/theme';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const colors = Colors.light;

const toneColors = {
  blue: colors.blue,
  orange: colors.orange,
  green: colors.green,
};

type BaseCardProps = {
  title: string;
  price: number | null;
  detail?: string; // visas bredvid priset
  topRight?: string;
  bottomRight?: string;
  tone: keyof typeof toneColors;
  statusLabel: string; // för skärmläsare, eftersom färgen inte läses upp
  outlined?: boolean;
  onPress?: () => void;
};

export function BaseCard({
  title, price, detail, topRight, bottomRight, tone, statusLabel, outlined, onPress,
}: BaseCardProps) {
  const priceText = price === null ? 'Pris saknas' : `${price.toLocaleString('sv-SE')} kr`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[title, priceText, detail, topRight, bottomRight, statusLabel]
        .filter(Boolean)
        .join(', ')}
      style={({ pressed }) => [
        styles.card,
        outlined && styles.outlined,
        { borderLeftColor: toneColors[tone] },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.left}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <View style={styles.row}>
          <Text style={styles.price}>{priceText}</Text>
          {detail && <Text style={styles.muted}>{detail}</Text>}
        </View>
      </View>
      <View style={styles.right}>
        <Text style={styles.muted}>{topRight ?? ' '}</Text>
        <Text style={styles.muted}>{bottomRight ?? ' '}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: 12,
    backgroundColor: colors.cardBackground,
    borderRadius: 8,
    borderLeftWidth: 8,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.12)',
  },
  outlined: {
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.12)',
    boxShadow: 'none',
  },
  pressed: { opacity: 0.7 },
  left: { flex: 1, gap: Spacing.half },
  right: { alignItems: 'flex-end', gap: Spacing.half },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 14, fontWeight: '700', color: colors.text },
  price: { fontSize: 12, color: colors.text },
  muted: { fontSize: 12, color: colors.textSecondary },
});
