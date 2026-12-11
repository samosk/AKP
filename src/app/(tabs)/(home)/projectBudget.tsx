import { BudgetOverview } from '@/components/budget-overview';
import { Screen } from '@/components/screen';
import { type BudgetPart } from '@/lib/budget';
import { useRouter } from 'expo-router';

// Låtsasdata tills Supabase är inkopplat. Behåll sorteringen, färgerna följer ordningen.
const rooms: BudgetPart[] = [
  { id: '1', name: 'Kök', budget: 60000, spent: 42000, planned: 12000 },
  { id: '2', name: 'Vardagsrum', budget: 40000, spent: 8000, planned: 15000 },
  { id: '3', name: 'Badrum', budget: 35000, spent: 12000, planned: 9000 },
  { id: '4', name: 'Sovrum', budget: 15000, spent: 3000, planned: 2000 },
];

export default function ProjectBudgetScreen() {
  const router = useRouter();

  return (
    <Screen scroll>
      <BudgetOverview
        scope="project"
        budget={150000}
        sold={5000}
        parts={rooms}
        onPartPress={() => router.push('/roomBudget')}
      />
    </Screen>
  );
}