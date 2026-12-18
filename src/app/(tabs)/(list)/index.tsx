import { ProductCard } from '@/components/cards/product-card';
import { ServiceCard } from '@/components/cards/service-card';
import { Screen } from '@/components/screen';
import { FilterSheet } from '@/components/search/filter-sheet';
import { SortSheet } from '@/components/search/sort-sheet';
import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { SearchField } from '@/components/ui/search-field';
import { Colors, Spacing } from '@/constants/theme';
import { useProject } from '@/lib/project-context';
import {
  applyFilters,
  buildOptions,
  buildSections,
  countActiveFilters,
  emptyFilters,
  fetchSearchItems,
  type Filters,
  type ListItem,
  type SortKey,
} from '@/lib/search';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, SectionList, StyleSheet, View } from 'react-native';

export default function ListScreen() {
  const router = useRouter();
  const { projectId } = useProject();

  const [items, setItems] = useState<ListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [sort, setSort] = useState<SortKey>('name-asc');
  const [sheet, setSheet] = useState<'filter' | 'sort' | null>(null);

  const load = useCallback(async () => {
    try {
      setItems(await fetchSearchItems(projectId));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Något gick fel');
    }
  }, [projectId]);

  // Ladda om varje gång fliken får fokus (t.ex. efter att man lagt till något)
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load().finally(() => setLoading(false));
    }, [load]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const options = useMemo(() => buildOptions(items), [items]);
  const filtered = useMemo(() => applyFilters(items, filters, search), [items, filters, search]);
  const sections = useMemo(() => buildSections(filtered, sort), [filtered, sort]);
  const activeFilters = countActiveFilters(filters);

  return (
    <Screen>
      <View style={styles.container}>
        {/* Sticky search and filter header */}
        <View style={styles.header}>
          <SearchField
            value={search}
            onChangeText={setSearch}
            placeholder="Sök efter produkt eller tjänst"
          />

          <View style={styles.buttons}>
            <Chip
              label={activeFilters > 0 ? `Filtrera (${activeFilters})` : 'Filtrera'}
              icon="options-outline"
              active={activeFilters > 0}
              onPress={() => setSheet('filter')}
            />
            <Chip
              label="Sortera"
              icon="swap-vertical"
              onPress={() => setSheet('sort')}
            />
          </View>
        </View>

        {/* Scrollable results */}
        <SectionList
          style={styles.list}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          sections={sections}
          keyExtractor={(item) => `${item.type}-${item.id}`}
          renderItem={({ item }) =>
            item.type === 'product' ? (
              <ProductCard
                {...item.card}
                onPress={() =>
                  router.push({
                    pathname: `/products/[id]`,
                    params: { id: item.id },
                  })
                }
              />
            ) : (
              <ServiceCard
                {...item.card}
                onPress={() =>
                  router.push({
                    pathname: `/services/[id]`,
                    params: { id: item.id },
                  })
                }
              />
            )
          }
          renderSectionHeader={({ section }) =>
            section.title ? (
              <ThemedText type="subheading" style={styles.sectionTitle}>
                {section.title}
              </ThemedText>
            ) : null
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator style={styles.status} />
            ) : error ? (
              <ThemedText style={[styles.status, styles.error]}>
                Kunde inte hämta data: {error}
              </ThemedText>
            ) : (
              <ThemedText themeColor="textSecondary" style={styles.status}>
                {items.length > 0
                  ? 'Inga träffar. Prova att ändra sökningen eller rensa filtren.'
                  : 'Inget att visa ännu.'}
              </ThemedText>
            )
          }
        />
      </View>

      <FilterSheet
        visible={sheet === 'filter'}
        onClose={() => setSheet(null)}
        filters={filters}
        onChange={setFilters}
        options={options}
        resultCount={filtered.length}
      />

      <SortSheet
        visible={sheet === 'sort'}
        onClose={() => setSheet(null)}
        value={sort}
        onChange={setSort}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignSelf: 'stretch',
  },
  list: {
    flex: 1,
  },
  content: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.half,
    gap: Spacing.two,
  },
  header: {
    gap: Spacing.two,
    paddingTop: Spacing.three,
    paddingHorizontal: Spacing.half,
    paddingBottom: Spacing.two,
    backgroundColor: Colors.light.background,
    zIndex: 1,
  },
  buttons: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  separator: {
    height: Spacing.two,
  },
  sectionTitle: {
    marginTop: Spacing.three,
    marginBottom: Spacing.two,
  },
  status: {
    textAlign: 'center',
    marginTop: Spacing.four,
  },
  error: {
    color: Colors.light.orange,
  },
});