import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { DynamicButton } from '@/components/buttons/dynamic-button';
import { NextStepButton, PreviousStepButton } from '@/components/buttons/step-buttons';
import { FloorDropdown } from '@/components/dropdowns/floor-dropdown';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useFloors } from '@/hooks/use-floors';

type LocationStepProps = {
  projectId: string | null;
  selectedRoomIds: ReadonlySet<string>;
  onToggleRoom: (roomId: string) => void;
  onAddRoom: () => void;
  onBack: () => void;
  onNext: (roomIds: string[]) => void;
};

export function LocationStep({
  projectId,
  selectedRoomIds,
  onToggleRoom,
  onAddRoom,
  onBack,
  onNext,
}: LocationStepProps) {
  const { floors, loading, error } = useFloors(projectId);
  const validRoomIds = floors.flatMap((floor) =>
    floor.rooms.filter((room) => selectedRoomIds.has(room.id)).map((room) => room.id),
  );
  const canContinue = Boolean(projectId && !loading && !error && validRoomIds.length > 0);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <ThemedText type="title" accessibilityRole="header" style={styles.title}>
          Välj plats
        </ThemedText>
        <ThemedText type="heading" accessibilityRole="header">
          Rumöversikt
        </ThemedText>

        {!projectId ? (
          <ThemedText themeColor="textSecondary">Välj ett projekt för att se dess rum.</ThemedText>
        ) : (
          <>
            {loading && floors.length === 0 && <ActivityIndicator />}
            {error && (
              <ThemedText themeColor="textSecondary">
                Kunde inte hämta rummen: {error}
              </ThemedText>
            )}
            {!loading && !error && floors.every((floor) => floor.rooms.length === 0) && (
              <ThemedText themeColor="textSecondary">Det finns inga rum i projektet ännu.</ThemedText>
            )}
            {floors.map((floor, index) => (
              <FloorDropdown
                key={floor.id}
                floor={floor}
                selection={{ selectedRoomIds, onToggleRoom, initiallyExpanded: index === 0 }}
              />
            ))}

            <DynamicButton label="Lägg till rum +" onPress={onAddRoom} />
          </>
        )}
      </ScrollView>

      <View style={styles.actions}>
        <PreviousStepButton onPress={onBack} />
        <NextStepButton
          disabled={!canContinue}
          onPress={() => {
            if (canContinue) onNext(validRoomIds);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.one,
    paddingBottom: Spacing.four,
  },
  title: {
    textAlign: 'center',
    marginTop: Spacing.five,
    marginBottom: Spacing.five,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
    paddingHorizontal: Spacing.one,
    paddingVertical: Spacing.three,
  },
});
