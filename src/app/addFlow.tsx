import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddTypeStep, type AddType } from '@/components/add-flow/add-type-step';
import { LocationStep } from '@/components/add-flow/location-step';
import { CloseButton } from '@/components/buttons/close-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useProject } from '@/lib/project-context';

export default function AddFlowScreen() {
  const { projectId } = useProject();

  return <AddFlow key={projectId ?? 'no-project'} projectId={projectId} />;
}

function AddFlow({ projectId }: { projectId: string | null }) {
  const router = useRouter();
  const [addType, setAddType] = useState<AddType | null>(null);
  const [selectedRoomIds, setSelectedRoomIds] = useState<ReadonlySet<string>>(() => new Set());
  const [confirmedRoomIds, setConfirmedRoomIds] = useState<string[] | null>(null);

  function toggleRoom(roomId: string) {
    setConfirmedRoomIds(null);
    setSelectedRoomIds((current) => {
      const next = new Set(current);
      if (next.has(roomId)) {
        next.delete(roomId);
      } else {
        next.add(roomId);
      }
      return next;
    });
  }

  function addRoom() {
    if (!projectId) return;
    setConfirmedRoomIds(null);
    router.push({ pathname: '/addRoom', params: { projectId } });
  }

  function goBack() {
    setConfirmedRoomIds(null);
    setAddType(null);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.content}>
        <View style={styles.closeButtonContainer}>
          <CloseButton />
        </View>
        {addType === null ? (
          <AddTypeStep onSelect={setAddType} />
        ) : (
          <LocationStep
            projectId={projectId}
            selectedRoomIds={selectedRoomIds}
            onToggleRoom={toggleRoom}
            onAddRoom={addRoom}
            onBack={goBack}
            onNext={setConfirmedRoomIds}
          />
        )}
        {confirmedRoomIds && (
          <ThemedText
            accessibilityLiveRegion="polite"
            themeColor="textSecondary"
            style={styles.confirmation}
          >
            {confirmedRoomIds.length === 1 ? '1 rum valt' : `${confirmedRoomIds.length} rum valda`}
          </ThemedText>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center' },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
  },
  closeButtonContainer: { paddingTop: Spacing.two },
  confirmation: { textAlign: 'center', paddingBottom: Spacing.three },
});
