import { BackButton } from '@/components/buttons/back-button';
import { BudgetOverview } from '@/components/budget-overview';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useProjectBudget } from '@/hooks/use-budget';
import { type BudgetPart } from '@/lib/budget';
import { useProject } from '@/lib/project-context';
import { useRouter } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

const UNPLACED = 'unplaced';

export default function ProjectBudgetScreen() {
  const router = useRouter();
  const { projectId } = useProject();
  const { data, loading, error } = useProjectBudget(projectId);

  if (loading && !data) {
    return (
      <Screen>
        <BackButton />
        <ActivityIndicator />
      </Screen>
    );
  }

  if (error || !data) {
    return (
      <Screen>
        <BackButton />
        <ThemedText themeColor="textSecondary">
          {error ? `Kunde inte hämta budgeten: ${error}` : 'Inget projekt är valt.'}
        </ThemedText>
      </Screen>
    );
  }

  const parts: BudgetPart[] = data.rooms.map((room) => ({
    id: room.id,
    name: room.name,
    budget: room.budget,
    spent: room.spent,
    planned: room.planned,
    sold: room.sold,
  }));

  // Kostnader utan rum, t.ex. en tjänst som inte lagts i något rum än
  if (data.unplaced.spent > 0 || data.unplaced.planned > 0) {
    parts.push({ id: UNPLACED, name: 'Ej placerat', ...data.unplaced });
  }

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View>
          <BackButton />
        </View>
        <ThemedText type="title" accessibilityRole="header" style={{ flex: 1 }}>
          Projektbudget
        </ThemedText>
      </View>
      <BudgetOverview
        scope="project"
        budget={data.budget}
        sold={data.sold}
        parts={parts}
        onPartPress={(part) => {
          if (part.id === UNPLACED) return;
          router.push({ pathname: '/roomBudget', params: { roomId: part.id } });
        }}
      />
    </Screen>
  );
}
