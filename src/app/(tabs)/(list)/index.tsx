import { ProductCard, type ProductCardProps } from '@/components/cards/product-card';
import { ServiceCard, type ServiceCardProps } from '@/components/cards/service-card';
import { Screen } from '@/components/screen';
import { Colors, Spacing } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type ListItem =
  | ({ type: 'product'; id: string } & ProductCardProps)
  | ({ type: 'service'; id: string } & ServiceCardProps);

type Filter = 'all' | 'product' | 'service';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Alla' },
  { key: 'product', label: 'Produkter' },
  { key: 'service', label: 'Tjänster' },
];

// ---- Row types for the two queries ------------------------------------------
type ProductRow = {
  id: string;
  name: string;
  price: number | null;
  unit: string;
  product_placements: {
    amount: number;
    status: string;
    categories: { room_id: string } | null;
  }[];
};

type ServiceRow = {
  id: string;
  name: string;
  quote_price: number;
  final_price: number | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  service_placements: { categories: { room_id: string } | null }[];
};

// ---- Row -> card props ------------------------------------------------------
function toProductItem(row: ProductRow): ListItem {
  const placements = row.product_placements ?? [];
  const amount = placements.reduce((sum, p) => sum + Number(p.amount), 0);
  const rooms = new Set(
    placements.map((p) => p.categories?.room_id).filter(Boolean),
  );
  // A product can have a different status per placement; the card shows one,
  // so use the first one (they are usually the same).
  const status = placements[0]?.status ?? 'förslag';

  return {
    type: 'product',
    id: row.id,
    name: row.name,
    totalPrice: row.price == null ? null : Number(row.price) * amount,
    amount,
    unit: row.unit as ProductCardProps['unit'],
    roomCount: rooms.size,
    status: status as ProductCardProps['status'],
  };
}

function toServiceItem(row: ServiceRow): ListItem {
  const rooms = new Set(
    (row.service_placements ?? []).map((p) => p.categories?.room_id).filter(Boolean),
  );

  return {
    type: 'service',
    id: row.id,
    name: row.name,
    quotePrice: Number(row.quote_price),
    finalPrice: row.final_price == null ? null : Number(row.final_price),
    startDate: row.start_date ? row.start_date.slice(0, 10) : null,
    endDate: row.end_date ? row.end_date.slice(0, 10) : null,
    roomCount: rooms.size,
    status: row.status as ServiceCardProps['status'],
  } as ListItem;
}

export default function ListScreen() {
  // Optional: pass ?projectId=... when navigating here to show one project only.
  const { projectId } = useLocalSearchParams<{ projectId?: string }>();

  const [items, setItems] = useState<ListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const load = useCallback(async () => {
    let productsQuery = supabase
      .from('products')
      .select('id, name, price, unit, product_placements(amount, status, categories(room_id))')
      .order('name');
    let servicesQuery = supabase
      .from('services')
      .select(
        'id, name, quote_price, final_price, start_date, end_date, status, service_placements(categories(room_id))',
      )
      .order('name');

    if (projectId) {
      productsQuery = productsQuery.eq('project_id', projectId);
      servicesQuery = servicesQuery.eq('project_id', projectId);
    }

    const [products, services] = await Promise.all([productsQuery, servicesQuery]);

    const failure = products.error ?? services.error;
    if (failure) {
      setError(failure.message);
      return;
    }

    setError(null);
    setItems([
      ...((products.data ?? []) as unknown as ProductRow[]).map(toProductItem),
      ...((services.data ?? []) as unknown as ServiceRow[]).map(toServiceItem),
    ]);
  }, [projectId]);

  // Reload every time the tab comes into focus (e.g. after adding something)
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

  const query = search.trim().toLowerCase();
  const visibleItems = items.filter(
    (item) =>
      (filter === 'all' || item.type === filter) &&
      item.name.toLowerCase().includes(query),
  );

  return (
    <Screen>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={visibleItems}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        renderItem={({ item }) =>
          item.type === 'product' ? <ProductCard {...item} /> : <ServiceCard {...item} />
        }
        keyboardShouldPersistTaps="handled"
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListHeaderComponent={
          <View>
            <TextInput
              style={styles.search}
              value={search}
              onChangeText={setSearch}
              placeholder="Sök efter produkt eller tjänst"
              placeholderTextColor={Colors.light.textSecondary}
            />
            <View style={styles.filters}>
              {FILTERS.map(({ key, label }) => {
                const active = filter === key;
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => setFilter(key)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={styles.status} />
          ) : error ? (
            <Text style={[styles.status, styles.error]}>Kunde inte hämta data: {error}</Text>
          ) : (
            <Text style={styles.status}>Inget att visa ännu.</Text>
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, alignSelf: 'stretch' },
  content: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.half, // plats för kortens skugga
    gap: Spacing.two,
  },
  search: {
    padding: Spacing.three,
    marginBottom: Spacing.two,
    borderRadius: 8,
    backgroundColor: Colors.light.cardBackground,
    color: Colors.light.text,
  },
  filters: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },
  chip: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 999,
    backgroundColor: Colors.light.cardBackground,
  },
  chipActive: {
    backgroundColor: Colors.light.text,
  },
  chipText: {
    color: Colors.light.text,
    fontWeight: '600',
  },
  chipTextActive: {
    color: Colors.light.cardBackground,
  },
  status: {
    textAlign: 'center',
    marginTop: Spacing.four,
    color: Colors.light.textSecondary,
  },
  error: {
    color: '#c0392b',
  },
});