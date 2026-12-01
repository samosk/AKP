import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { Link } from 'expo-router';


export default function HomeScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>

        <Text style={{ fontSize: 25, justifyContent: 'center' }}>
          Helloing, här startar appen (Projektsidan)
        </Text>

        <Link href="/productList" style={styles.button}>
          Gå till projektlistan
        </Link>

        <Link href="/projectBudget" style={styles.button}>
          Gå till budget sidan
        </Link>

        <Link href="/roomPage" style={styles.button}>
          Gå till rums-vyn
        </Link>

        <Link href="/addRoom" style={styles.button}>
          Lägg till rum
        </Link>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,

  },
  button: {
    fontSize: 20,
    textDecorationLine: 'underline',
  },
});
