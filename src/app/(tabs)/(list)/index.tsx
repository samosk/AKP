import { ProductCard, type ProductCardProps } from '@/components/cards/product-card';
import { ServiceCard, type ServiceCardProps } from '@/components/cards/service-card';
import { Screen } from '@/components/screen';
import { Colors, Spacing } from '@/constants/theme';
import { useState } from 'react';
import { FlatList, StyleSheet, TextInput } from 'react-native';

type ListItem =
  | ({ type: 'product'; id: string } & ProductCardProps)
  | ({ type: 'service'; id: string } & ServiceCardProps);

// Testdata tills Supabase är inkopplat
const items: ListItem[] = [
  { type: 'product', id: '1', name: 'Kakel 15×15 vit', totalPrice: 4000, amount: 8, unit: 'pkt', roomCount: 2, status: 'köpt' },
  { type: 'product', id: '2', name: 'Väggfärg vit', totalPrice: 899, amount: 10, unit: 'l', roomCount: 1, status: 'favorit' },
  { type: 'product', id: '3', name: 'Golvlist ek', totalPrice: null, amount: 24, unit: 'm', roomCount: 3, status: 'förslag' },
  { type: 'service', id: '4', name: 'Golvläggare', quotePrice: 40000, finalPrice: null, startDate: '2027-01-14', endDate: '2027-01-18', roomCount: 2, status: 'planerad' },
];

export default function ListScreen() {
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();
  const visibleItems = items.filter((item) =>
    item.name.toLowerCase().includes(query),
  );

  return (
    <Screen>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={visibleItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) =>
          item.type === 'product' ? <ProductCard {...item} /> : <ServiceCard {...item} />
        }
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <TextInput
            style={styles.search}
            value={search}
            onChangeText={setSearch}
            placeholder="Sök efter produkt eller tjänst"
            placeholderTextColor={Colors.light.textSecondary}
          />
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
});