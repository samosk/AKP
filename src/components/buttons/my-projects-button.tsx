import { Colors, Spacing, Typography } from '@/constants/theme';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export function MyProjectsButton() {
  const router = useRouter();

  function handlePress() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/projectList');
    }
  }

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Mina projekt"
      activeOpacity={0.7}
      onPress={handlePress}
      style={styles.button}
    >
      <MaterialCommunityIcons
        name="arrow-left"
        size={24}
        color={Colors.light.text}
        accessible={false}
      />
      <Text style={styles.label}>Mina projekt</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: 48,
    paddingLeft: 12,
    paddingRight: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 24,
    backgroundColor: Colors.light.cardBackground,
    boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.12)',
  },
  label: {
    ...Typography.subheading,
    flexShrink: 1,
    color: Colors.light.text,
  },
});
