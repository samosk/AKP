import { BackButton } from '@/components/buttons/back-button';
import { BudgetOverview } from '@/components/budget-overview';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useProjectBudget } from '@/hooks/use-budget';
import { useProject } from '@/lib/project-context';
import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

export default function RoomBudgetScreen() {
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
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

  const room = data?.rooms.find((candidate) => candidate.id === roomId);

  if (error || !room) {
    return (
      <Screen>
        <BackButton />
        <ThemedText themeColor="textSecondary">
          {error ? `Kunde inte hämta budgeten: ${error}` : 'Rummet hittades inte.'}
        </ThemedText>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View>
          <BackButton />
        </View>
        <ThemedText type="title" accessibilityRole="header" style={{ flex: 1 }}>
          Rumsbudget
        </ThemedText>
      </View>
      <BudgetOverview scope="room" budget={room.budget} sold={room.sold} parts={room.categories} />
    </Screen>
  );
}
