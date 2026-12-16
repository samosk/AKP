import { BudgetCard } from '@/components/cards/budget-card';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useProjectBudget } from '@/hooks/use-budget';
import { useProject } from '@/lib/project-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator } from 'react-native';

export default function ViewRoomScreen() {
  const router = useRouter();
  // roomId skickas med av FloorDropdown när man trycker på ett rum
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
  const { projectId } = useProject();
  const { data, loading, error } = useProjectBudget(projectId);

  if (loading && !data) {
    return (
      <Screen>
        <ActivityIndicator />
      </Screen>
    );
  }

  const room = data?.rooms.find((candidate) => candidate.id === roomId);

  if (error || !room) {
    return (
      <Screen>
        <ThemedText themeColor="textSecondary">
          {error ? `Kunde inte hämta rummet: ${error}` : 'Rummet hittades inte.'}
        </ThemedText>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <ThemedText type="title">{room.name}</ThemedText>

      <BudgetCard
        scope="room"
        budget={room.budget}
        spent={room.spent}
        planned={room.planned}
        sold={room.sold}
        onPress={() => router.push({ pathname: '/roomBudget', params: { roomId: room.id } })}
      />

      <ThemedText type="heading">Kategorier</ThemedText>
      <ThemedText>Här ser man innehållet i ett rum</ThemedText>
    </Screen>
  );
}