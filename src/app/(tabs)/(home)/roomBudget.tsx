import { BudgetOverview } from '@/components/budget-overview';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useProjectBudget } from '@/hooks/use-budget';
import { useProject } from '@/lib/project-context';
import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator } from 'react-native';

export default function RoomBudgetScreen() {
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
  const { projectId } = useProject();
  const { data, loading, error } = useProjectBudget(projectId);

  if (loading && !data) {
    return (
      <Screen back>
        <ActivityIndicator />
      </Screen>
    );
  }

  const room = data?.rooms.find((candidate) => candidate.id === roomId);

  if (error || !room) {
    return (
      <Screen back>
        <ThemedText themeColor="textSecondary">
          {error ? `Kunde inte hämta budgeten: ${error}` : 'Rummet hittades inte.'}
        </ThemedText>
      </Screen>
    );
  }

  return (
    <Screen scroll back headerTitle="Rumsbudget">
      <BudgetOverview scope="room" budget={room.budget} sold={room.sold} parts={room.categories} />
    </Screen>
  );
}
