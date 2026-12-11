import { BudgetOverview } from '@/components/budget-overview';
import { Screen } from '@/components/screen';
import { type BudgetPart } from '@/lib/budget';

// Låtsasdata tills Supabase är inkopplat
const categories: BudgetPart[] = [
  { id: '1', name: 'Köksstomme', spent: 24000, planned: 6000 },
  { id: '2', name: 'Vitvaror', spent: 10000, planned: 4000 },
  { id: '3', name: 'Belysning', spent: 3000, planned: 1500 },
  { id: '4', name: 'Tjänster', spent: 5000, planned: 12000 },
];

export default function RoomBudgetScreen() {
  return (
    <Screen scroll>
      <BudgetOverview scope="room" budget={60000} sold={2000} parts={categories} />
    </Screen>
  );
}