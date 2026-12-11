import { Colors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

type Props = {
  label?: string | null;
};

export function BackButton({ label = 'Tillbaka' }: Props) {
  const router = useRouter();

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Gå tillbaka"
      activeOpacity={0.7}
      onPress={() => router.back()}
      hitSlop={10}
      style={styles.button}
    >
    <Ionicons name="chevron-back" size={24} color={Colors.light.text} />
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </TouchableOpacity>
  );
}

export function HeaderBackButton({ label = 'Tillbaka' }: Props) {
  return (
    <Stack.Toolbar placement="left">
      <Stack.Toolbar.View hidesSharedBackground>
        <BackButton label={label} />
      </Stack.Toolbar.View>
    </Stack.Toolbar>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.light.white,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,

    shadowColor: Colors.light.text,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,

  },
  label: {
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: 500,
  },
});