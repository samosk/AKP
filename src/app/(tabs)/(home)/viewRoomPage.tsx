import { BackButton } from '@/components/buttons/back-button';
import { BudgetCard } from '@/components/cards/budget-card';
import type { ProductStatus, ProductUnit } from '@/components/cards/product-card';
import type { ServiceStatus } from '@/components/cards/service-card';
import { CategoryDropdown, type CategoryDropdownData } from '@/components/dropdowns/category-dropdown';
import { AddCategoryModal } from '@/components/modals/add-category-modal';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useProjectBudget } from '@/hooks/use-budget';
import { useProject } from '@/lib/project-context';
import { supabase } from '@/lib/supabase';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

type RoomServiceRow = {
  id: string;
  name: string;
  quote_price: number;
  final_price: number | null;
  start_date: string | null;
  end_date: string | null;
  status: ServiceStatus;
};

type RoomCategoryRow = {
  id: string;
  category_name: string;
  product_placements: {
    id: string;
    amount: number;
    status: string;
    products: { name: string; price: number | null; unit: ProductUnit } | null;
  }[];
  service_placements: { services: RoomServiceRow | null }[];
};

function toProductStatus(status: string): ProductStatus {
  if (status === 'favorit') return 'favorit';
  if (status === 'köpt' || status === 'sålt') return 'köpt';
  return 'förslag';
}

function RoomCategories({ roomId }: { roomId: string }) {
  const [room, setRoom] = useState<{
    type: string;
    categories: CategoryDropdownData[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadCategories() {
        const { data, error } = await supabase
          .from('rooms')
          .select(`
            room_type,
            categories(
              id, category_name,
              product_placements(id, amount, status, products(name, price, unit)),
              service_placements(services(id, name, quote_price, final_price, start_date, end_date, status))
            )
          `)
          .eq('id', roomId)
          .order('category_name', { referencedTable: 'categories' })
          .single();

        if (!active) return;
        if (error) {
          setError(error.message);
          return;
        }

        const rows = (data.categories ?? []) as unknown as RoomCategoryRow[];
        const byName = new Map<string, Pick<RoomCategoryRow, 'id' | 'category_name' | 'product_placements'>>();
        for (const row of rows) {
          const name = row.category_name.trim();
          const key = name.toLowerCase();
          const existing = byName.get(key);
          if (existing) {
            existing.product_placements.push(...row.product_placements);
          } else {
            byName.set(key, { id: row.id, category_name: name, product_placements: [...row.product_placements] });
          }
        }

        const roomCategories: CategoryDropdownData[] = [...byName.values()].map(({ id, category_name, product_placements }) => ({
          id,
          name: category_name,
          products: product_placements.flatMap(({ id, amount, status, products: product }) => {
            if (!product) return [];

            const quantity = Number(amount);
            return [{
              id,
              name: product.name,
              totalPrice: product.price == null ? null : Number(product.price) * quantity,
              amount: quantity,
              unit: product.unit,
              roomCount: 1,
              status: toProductStatus(status),
            }];
          }),
        }));

        const servicesById = new Map<string, RoomServiceRow>();
        for (const row of rows) {
          for (const { services: service } of row.service_placements) {
            if (service) servicesById.set(service.id, service);
          }
        }

        if (servicesById.size > 0) {
          const services = [...servicesById.values()]
            .sort((a, b) => a.name.localeCompare(b.name, 'sv'))
            .map((service) => ({
              id: service.id,
              name: service.name,
              quotePrice: Number(service.quote_price),
              finalPrice: service.final_price == null ? null : Number(service.final_price),
              startDate: service.start_date?.slice(0, 10) ?? null,
              endDate: service.end_date?.slice(0, 10) ?? null,
              roomCount: 1,
              status: service.status,
            }));

          roomCategories.push({ id: 'room-services', name: 'Tjänster', services });
        }

        setRoom({
          type: data.room_type ?? '',
          categories: roomCategories,
        });
        setError(null);
      }

      void loadCategories();
      return () => {
        active = false;
      };
    }, [roomId]),
  );

  if (error) {
    return <ThemedText themeColor="textSecondary">Kunde inte hämta kategorier: {error}</ThemedText>;
  }
  if (!room) return <ActivityIndicator />;

  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <ThemedText type="heading">Kategorier</ThemedText>
        <View style={{ marginLeft: 'auto', maxWidth: '100%' }}>
          <AddCategoryModal
            roomId={roomId}
            roomType={room.type}
            existingCategories={room.categories.filter((c) => c.products).map((c) => c.name)}
            onSave={({ id, name }) => {
              setRoom((current) => {
                const key = name.trim().toLowerCase();
                if (!current || current.categories.some((category) =>
                  category.id === id || (category.products && category.name.trim().toLowerCase() === key)
                )) return current;

                const categories: CategoryDropdownData[] = [...current.categories, { id, name: name.trim(), products: [] }];
                categories.sort((a, b) => {
                  if (a.services) return 1;
                  if (b.services) return -1;
                  return a.name.localeCompare(b.name, 'sv');
                });
                return { ...current, categories };
              });
            }}
          />
        </View>
      </View>
      {room.categories.map((category) => <CategoryDropdown key={category.id} category={category} />)}
    </>
  );
}

export default function ViewRoomScreen() {
  const router = useRouter();
  // roomId skickas med av FloorDropdown när man trycker på ett rum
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
          {error ? `Kunde inte hämta rummet: ${error}` : 'Rummet hittades inte.'}
        </ThemedText>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View>
          <BackButton label={null} />
        </View>
        <ThemedText type="title" accessibilityRole="header" style={{ flex: 1 }}>
          {room.name}
        </ThemedText>
      </View>

      <BudgetCard
        scope="room"
        budget={room.budget}
        spent={room.spent}
        planned={room.planned}
        sold={room.sold}
        onPress={() => router.push({ pathname: '/roomBudget', params: { roomId: room.id } })}
      />

      <RoomCategories key={room.id} roomId={room.id} />
    </Screen>
  );
}
