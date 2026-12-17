import { BackButton } from '@/components/buttons/back-button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { StyleSheet, View } from 'react-native';

type Props = {
  label?: string | null;
  title?: string;
  showBackButton?: boolean;
};

export function AppHeader({
  label,
  title,
  showBackButton = false,
}: Props) {
  if (!showBackButton) return null;

  return (
    <View style={styles.header}>
      <View>
        <BackButton label={label} />
      </View>
      {!!title && (
        <ThemedText type="title" accessibilityRole="header" style={styles.title}>
          {title}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
    gap: 12,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: { flex: 1 },
});
