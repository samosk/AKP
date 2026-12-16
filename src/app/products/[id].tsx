import { BackButton } from '@/components/buttons/back-button';
import { ProductStatus, type ProductStatusValue } from '@/components/dropdowns/product-status';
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
	fetchProductDetails,
	formatKr,
	safeHttpUrl,
	updateDescription,
	updateProductStatus,
} from '@/lib/items';
import { fetchPlacements, savePlacements } from '@/lib/placements';
import { useProject } from '@/lib/project-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, Alert, Image, Linking, Pressable, StyleSheet, View } from 'react-native';

// Databasen använder svenska värden, dropdownen engelska nycklar
const toValue: Record<string, ProductStatusValue> = {
  förslag: 'suggestion',
  favorit: 'favorite',
  köpt: 'purchased',
};
const toDb: Record<ProductStatusValue, string> = {
  suggestion: 'förslag',
  favorite: 'favorit',
  purchased: 'köpt',
};

export default function ViewProductScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { projectId } = useProject();

  const load = useCallback(
    async () => (projectId && id ? fetchProductDetails(projectId, id) : null),
    [projectId, id],
  );
  const { data: product, setData, loading, error, reload } = useLoad(load);

  if (loading && !product) {
    return (
      <Screen>
        <ActivityIndicator />
      </Screen>
    );
  }

  if (error || !product || !projectId) {
    return (
      <Screen>
        <ThemedText themeColor="textSecondary">
          {error ? `Kunde inte hämta produkten: ${error}` : 'Produkten hittades inte.'}
        </ThemedText>
      </Screen>
    );
  }

  const productId = product.id;
  const imageUrl = safeHttpUrl(product.image);
  const linkUrl = safeHttpUrl(product.link);
  const statusValue = toValue[product.status];

  async function changeStatus(next: ProductStatusValue) {
    const previous = product!;
    setData({ ...previous, status: toDb[next] }); // visa direkt, ångra om det misslyckas
    try {
      await updateProductStatus(productId, toDb[next]);
    } catch (e) {
      setData(previous);
      Alert.alert('Kunde inte ändra status', e instanceof Error ? e.message : 'Något gick fel');
    }
  }

  function confirmRemove() {
    Alert.alert('Ta bort produkten?', 'Produkten och alla dess placeringar tas bort. Det går inte att ångra.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Ta bort',
        style: 'destructive',
        onPress: async () => {
          try {
            const placements = await fetchPlacements(projectId!, productId, 'product');
            await savePlacements(projectId!, productId, 'product', placements, [], true);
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

      {imageUrl && <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="contain" />}

      <ThemedText type="heading">{product.name}</ThemedText>

      <Card style={styles.summary}>
        <View style={styles.column}>
          <View>
            <ThemedText type="caption">Pris</ThemedText>
            <ThemedText type="label" themeColor="titleText">
              {product.price === null ? 'Pris saknas' : `${formatKr(product.price)} ${product.unit}`}
            </ThemedText>
          </View>
          <View>
            <ThemedText type="caption">Totalt pris</ThemedText>
            <ThemedText type="heading">
              {product.price === null ? '-- kr' : formatKr(product.price * product.amount)}
            </ThemedText>
          </View>
        </View>

        <View style={styles.column}>
          <View>
            <ThemedText type="caption">Antal</ThemedText>
            <ThemedText type="label" themeColor="titleText">
              {Number(product.amount.toFixed(3))} {product.unit}
            </ThemedText>
          </View>
          {statusValue && <ProductStatus value={statusValue} onChange={changeStatus} />}
        </View>
      </Card>

      <View style={styles.headingRow}>
        <ThemedText type="heading">Produktöversikt</ThemedText>
        {linkUrl && (
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(linkUrl)}>
            <ThemedText type="caption" style={styles.link}>
              Länk till produkt
            </ThemedText>
          </Pressable>
        )}
      </View>

      <DescriptionCard
        value={product.description}
        chips={[
          ...(product.store ? [`Butik: ${product.store}`] : []),
          ...product.categories.map((category) => `Kategori: ${category}`),
        ]}
        onSave={async (text) => {
          await updateDescription('product', projectId, productId, text);
          setData({ ...product, description: text });
        }}
      />

      <RoomsCard rooms={product.rooms} unit={product.unit}>
        <ConnectedPlacementEditor
          itemId={productId}
          kind="product"
          unit={product.unit}
          unitPrice={product.price ?? undefined}
          onSaved={({ deleted }) => (deleted ? router.back() : reload())}
        />
        {/* TODO: "+ Lägg till i fler rum", behöver kategoriväljaren (select-category-modal) */}
      </RoomsCard>

      <RemoveButton label="Ta bort produkt" onPress={confirmRemove} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 220, borderRadius: 8, backgroundColor: Colors.light.cardBackground },
  summary: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.three },
  column: { flex: 1, justifyContent: 'space-between', gap: Spacing.three },
  headingRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  link: { color: Colors.light.blue, textDecorationLine: 'underline' },
});