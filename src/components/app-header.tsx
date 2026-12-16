import { BackButton } from '@/components/buttons/back-button';
import { Platform, StyleSheet, View } from 'react-native';

type Props = {
  label?: string | null;
  showBackButton?: boolean;
};

export function AppHeader({
  label = 'Tillbaka',
  showBackButton = false,
}: Props) {
  if (!showBackButton) return null;

  return (
    <View style={styles.header}>
      <BackButton label={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: Platform.OS === 'ios' ? 54 : 56,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
});