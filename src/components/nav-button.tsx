import { Link, type Href } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

import { Spacing } from '@/constants/theme';

type Props = {
  href: Href;
  label: string;
};

export function NavButton({ href, label }: Props) {
  return (
    <Link href={href} asChild>
      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={0.7}
        style={styles.button}
      >
        <Text style={styles.label}>{label}</Text>
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#208AEF',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: 12,
  },
  label: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});