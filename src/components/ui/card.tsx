import { Colors, Spacing } from '@/constants/theme';
import { StyleSheet, View, type ViewProps } from 'react-native';

// Vitt kort med samma skugga som övriga kort i appen
export function Card({ style, ...rest }: ViewProps) {
  return <View style={[styles.card, style]} {...rest} />;
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.three,
    gap: Spacing.three,
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 8,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.12)',
  },
});