import { BackButton } from '@/components/buttons/back-button';
import { ServiceStatus, type ServiceStatusValue } from '@/components/dropdowns/service-status';
import { DescriptionCard } from '@/components/item-detail/description-card';
import { RemoveButton } from '@/components/item-detail/remove-button';
import { RoomsCard } from '@/components/item-detail/rooms-card';
import { ConnectedPlacementEditor } from '@/components/modals/edit-placement-modal';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Colors, Spacing } from '@/constants/theme';
import { useLoad } from '@/hooks/use-load';
import {
	fetchServiceDetails,
	formatKr,
	formatPeriod,
	phoneHref,
	updateDescription,
	updateServiceStatus,
} from '@/lib/items';
import { fetchPlacements, savePlacements } from '@/lib/placements';
import { useProject } from '@/lib/project-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, View } from 'react-native';

const toValue: Record<string, ServiceStatusValue> = {
  förslag: 'suggestion',
  planerad: 'planned',
  färdigt: 'completed',
};
const toDb: Record<ServiceStatusValue, string> = {
  suggestion: 'förslag',
  planned: 'planerad',
  completed: 'färdigt',
};

export default function ViewServiceScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { projectId } = useProject();

  const load = useCallback(
    async () => (projectId && id ? fetchServiceDetails(projectId, id) : null),
    [projectId, id],
  );
  const { data: service, setData, loading, error, reload } = useLoad(load);

  if (loading && !service) {
    return (
      <Screen>
        <ActivityIndicator />
      </Screen>
    );
  }

  if (error || !service || !projectId) {
    return (
      <Screen>
        <ThemedText themeColor="textSecondary">
          {error ? `Kunde inte hämta tjänsten: ${error}` : 'Tjänsten hittades inte.'}
        </ThemedText>
      </Screen>
    );
  }

  const serviceId = service.id;
  const statusValue = toValue[service.status];

  async function changeStatus(next: ServiceStatusValue) {
    const previous = service!;
    setData({ ...previous, status: toDb[next] });
    try {
      await updateServiceStatus(projectId!, serviceId, toDb[next]);
    } catch (e) {
      setData(previous);
      Alert.alert('Kunde inte ändra status', e instanceof Error ? e.message : 'Något gick fel');
    }
  }

  function confirmRemove() {
    Alert.alert('Ta bort tjänsten?', 'Tjänsten och alla dess placeringar tas bort. Det går inte att ångra.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Ta bort',
        style: 'destructive',
        onPress: async () => {
          try {
            const placements = await fetchPlacements(projectId!, serviceId, 'service');
            await savePlacements(projectId!, serviceId, 'service', placements, [], true);
            router.back();
          } catch (e) {
            Alert.alert('Kunde inte ta bort', e instanceof Error ? e.message : 'Något gick fel');
          }
        },
      },
    ]);
  }

  return (
    <Screen scroll>
      <BackButton />

      <ThemedText type="heading">{service.name}</ThemedText>

      <Card style={styles.summary}>
        <View style={styles.column}>
          <View>
            <ThemedText type="caption">Offert pris</ThemedText>
            <ThemedText type="label" themeColor="titleText">
              {formatKr(service.quotePrice)}
            </ThemedText>
          </View>
          <View>
            <ThemedText type="caption">Slutpris</ThemedText>
            <ThemedText type="heading">{service.finalPrice === null ? '-- kr' : formatKr(service.finalPrice)}</ThemedText>
          </View>
        </View>

        <View style={styles.column}>
          <View>
            <ThemedText type="caption">Period</ThemedText>
            <ThemedText type="label" themeColor="titleText">
              {formatPeriod(service.startDate, service.endDate)}
            </ThemedText>
          </View>
          {statusValue && <ServiceStatus value={statusValue} onChange={changeStatus} />}
        </View>
      </Card>

      <View style={styles.headingRow}>
        <ThemedText type="heading">Tjänstöversikt</ThemedText>
        {service.phone && (
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(phoneHref(service.phone!))}>
            <ThemedText type="caption" style={styles.link}>
              Tel: {service.phone}
            </ThemedText>
          </Pressable>
        )}
      </View>

      <DescriptionCard
        value={service.description}
        chips={[
          ...(service.contractor ? [`Företag: ${service.contractor}`] : []),
          ...(service.email ? [`E-post: ${service.email}`] : []),
        ]}
        onSave={async (text) => {
          await updateDescription('service', projectId, serviceId, text);
          setData({ ...service, description: text });
        }}
      />

      <RoomsCard rooms={service.rooms}>
        <ConnectedPlacementEditor
          itemId={serviceId}
          kind="service"
          onSaved={({ deleted }) => (deleted ? router.back() : reload())}
        />
        {/* TODO: "+ Lägg till i fler rum", behöver kategoriväljaren (select-category-modal) */}
      </RoomsCard>

      <RemoveButton label="Ta bort tjänst" onPress={confirmRemove} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.three },
  column: { flex: 1, justifyContent: 'space-between', gap: Spacing.three },
  headingRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  link: { color: Colors.light.blue, textDecorationLine: 'underline' },
});