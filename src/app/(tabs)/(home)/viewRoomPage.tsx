import { BudgetCard } from '@/components/cards/budget-card';
import { NavButton } from '@/components/nav-button';
import { Screen } from '@/components/screen';
import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

export default function ViewRoomScreen() {
  const router = useRouter();

  return (
    <Screen scroll>
      <Text style={styles.title}>Kök</Text>

      {/* Låtsasdata tills Supabase är inkopplat */}
      <BudgetCard
        scope="room"
        budget={42000}
        spent={12000}
        planned={15000}
        sold={2000}
        onPress={() => router.push('/roomBudget')}
      />

      <Text style={{ fontSize: 25 }}>Här ser man innehållet i ett rum</Text>
      <NavButton href="/roomBudget" label="Rumsbudget" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 32, fontWeight: '700' },
});