import type { ProductCardProps } from '@/components/cards/product-card';
import type { ServiceCardProps } from '@/components/cards/service-card';
import { supabase } from '@/lib/supabase';

// ---- Typer ------------------------------------------------------------------
// En "place" är en placering i en kategori, med rummet och våningen kategorin hör till.
export type Place = {
  categoryKey: string; // namnet i gemener, så att "Belysning" i två rum räknas som samma kategori
  categoryName: string;
  roomId: string;
  roomName: string;
  floorId: string;
  floorLabel: string;
  floorNumber: number;
  isBasement: boolean;
};

type BaseItem = {
  id: string;
  name: string;
  price: number | null;
  status: string;
  places: Place[];
};
export type ProductItem = BaseItem & { type: 'product'; card: ProductCardProps };
export type ServiceItem = BaseItem & { type: 'service'; card: ServiceCardProps };
export type ListItem = ProductItem | ServiceItem;

export type Filters = {
  types: string[]; // 'product' | 'service'
  statuses: string[];
  floors: string[]; // våningens id
  rooms: string[]; // rummets id
  categories: string[]; // kategorins namn (categoryKey)
};

export type SortKey = 'name-asc' | 'name-desc' | 'category-asc' | 'category-desc' | 'price-asc' | 'price-desc';

export type Section = { title: string | null; data: ListItem[] };
export type FilterOption = { value: string; label: string };

export const emptyFilters: Filters = { types: [], statuses: [], floors: [], rooms: [], categories: [] };

export const TYPE_OPTIONS: FilterOption[] = [
  { value: 'product', label: 'Produkter' },
  { value: 'service', label: 'Tjänster' },
];

// Favorit och köpt gäller produkter. Planerad och färdigt gäller tjänster.
export const STATUS_OPTIONS: FilterOption[] = [
  { value: 'förslag', label: 'Förslag' },
  { value: 'favorit', label: 'Favorit' },
  { value: 'köpt', label: 'Köpt' },
  { value: 'planerad', label: 'Planerad' },
  { value: 'färdigt', label: 'Färdigt' },
];

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'name-asc', label: 'Bokstavsordning A–Ö' },
  { value: 'name-desc', label: 'Bokstavsordning Ö–A' },
  { value: 'category-asc', label: 'Kategori A–Ö' },
  { value: 'category-desc', label: 'Kategori Ö–A' },
  { value: 'price-asc', label: 'Pris, lägst först' },
  { value: 'price-desc', label: 'Pris, högst först' },
];

const NO_CATEGORY = 'Utan kategori';

// ---- Hämta och göra om data -------------------------------------------------
type PlaceRow = {
  categories: {
    id: string;
    category_name: string;
    rooms: {
      id: string;
      room_name: string;
      floors: { id: string; floor_number: number; is_basement: boolean } | null;
    } | null;
  } | null;
};

type ProductRow = {
  id: string;
  name: string;
  price: number | null;
  unit: string;
  product_placements: (PlaceRow & { amount: number; status: string })[];
};

type ServiceRow = {
  id: string;
  name: string;
  quote_price: number;
  final_price: number | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  service_placements: PlaceRow[];
};

const PLACE = 'categories(id, category_name, rooms(id, room_name, floors(id, floor_number, is_basement)))';

function toPlaces(rows: PlaceRow[] | null): Place[] {
  return (rows ?? []).flatMap((row) => {
    const category = row.categories;
    const room = category?.rooms;
    const floor = room?.floors;
    if (!category || !room || !floor) return [];

    return [
      {
        categoryKey: category.category_name.trim().toLowerCase(),
        categoryName: category.category_name,
        roomId: room.id,
        roomName: room.room_name,
        floorId: floor.id,
        floorLabel: floor.is_basement ? 'Källare' : `Våning ${floor.floor_number}`,
        floorNumber: floor.floor_number,
        isBasement: floor.is_basement,
      },
    ];
  });
}

const roomCount = (places: Place[]) => new Set(places.map((place) => place.roomId)).size;

function toProductItem(row: ProductRow): ProductItem {
  const placements = row.product_placements ?? [];
  const places = toPlaces(placements);
  const amount = placements.reduce((sum, p) => sum + Number(p.amount), 0);
  // En produkt kan ha olika status per placering. Kortet visar den första, så filtret går på den också.
  const status = placements[0]?.status ?? 'förslag';
  const totalPrice = row.price == null ? null : Number(row.price) * amount;

  return {
    type: 'product',
    id: row.id,
    name: row.name,
    price: totalPrice,
    status,
    places,
    card: {
      name: row.name,
      totalPrice,
      amount,
      unit: row.unit as ProductCardProps['unit'],
      roomCount: roomCount(places),
      status: status as ProductCardProps['status'],
    },
  };
}

function toServiceItem(row: ServiceRow): ServiceItem {
  const places = toPlaces(row.service_placements);
  const quotePrice = Number(row.quote_price);
  const finalPrice = row.final_price == null ? null : Number(row.final_price);

  return {
    type: 'service',
    id: row.id,
    name: row.name,
    price: finalPrice ?? quotePrice,
    status: row.status,
    places,
    card: {
      name: row.name,
      quotePrice,
      finalPrice,
      startDate: row.start_date ? row.start_date.slice(0, 10) : null,
      endDate: row.end_date ? row.end_date.slice(0, 10) : null,
      roomCount: roomCount(places),
      status: row.status as ServiceCardProps['status'],
    },
  };
}

export async function fetchSearchItems(projectId: string | null): Promise<ListItem[]> {
  let productsQuery = supabase
    .from('products')
    .select(`id, name, price, unit, product_placements(amount, status, ${PLACE})`);
  let servicesQuery = supabase
    .from('services')
    .select(`id, name, quote_price, final_price, start_date, end_date, status, service_placements(${PLACE})`);

  if (projectId) {
    productsQuery = productsQuery.eq('project_id', projectId);
    servicesQuery = servicesQuery.eq('project_id', projectId);
  }

  const [products, services] = await Promise.all([productsQuery, servicesQuery]);
  const failure = products.error ?? services.error;
  if (failure) throw failure;

  return [
    ...((products.data ?? []) as unknown as ProductRow[])
      .map(toProductItem)
      // Sålda produkter är inlagda för att räknas som intäkt i budgeten och ska inte synas i listan
      .filter((item) => item.status !== 'sålt'),
    ...((services.data ?? []) as unknown as ServiceRow[]).map(toServiceItem),
  ];
}

// ---- Filteralternativ: bara sådant som finns i projektet ---------------------
export type SearchOptions = { floors: FilterOption[]; rooms: FilterOption[]; categories: FilterOption[] };

export function buildOptions(items: ListItem[]): SearchOptions {
  const floors = new Map<string, { label: string; basement: boolean; number: number }>();
  const rooms = new Map<string, { name: string; floorLabel: string }>();
  const categories = new Map<string, string>();

  for (const place of items.flatMap((item) => item.places)) {
    floors.set(place.floorId, { label: place.floorLabel, basement: place.isBasement, number: place.floorNumber });
    rooms.set(place.roomId, { name: place.roomName, floorLabel: place.floorLabel });
    if (!categories.has(place.categoryKey)) categories.set(place.categoryKey, place.categoryName);
  }

  const roomNameCount = new Map<string, number>();
  rooms.forEach(({ name }) => roomNameCount.set(name, (roomNameCount.get(name) ?? 0) + 1));

  return {
    floors: [...floors.entries()]
      .sort(([, a], [, b]) => Number(a.basement) - Number(b.basement) || a.number - b.number)
      .map(([value, { label }]) => ({ value, label })),
    rooms: [...rooms.entries()]
      .map(([value, { name, floorLabel }]) => ({
        value,
        // Finns två rum med samma namn visas våningen också
        label: (roomNameCount.get(name) ?? 0) > 1 ? `${name} (${floorLabel})` : name,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, 'sv')),
    categories: [...categories.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'sv')),
  };
}

// ---- Filtrera, söka, sortera --------------------------------------------------
export const toggleValue = (list: string[], value: string) =>
  list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value];

/** Antal filtergrupper som används, till texten på knappen. */
export const countActiveFilters = (filters: Filters) =>
  Object.values(filters).filter((list) => list.length > 0).length;

/** Inom en grupp räcker det att något stämmer (eller), mellan grupperna måste alla stämma (och). */
export function applyFilters(items: ListItem[], filters: Filters, search: string) {
  const query = search.trim().toLowerCase();
  const anyPlace = (item: ListItem, test: (place: Place) => boolean) => item.places.some(test);

  return items.filter(
    (item) =>
      (filters.types.length === 0 || filters.types.includes(item.type)) &&
      (filters.statuses.length === 0 || filters.statuses.includes(item.status)) &&
      (filters.floors.length === 0 || anyPlace(item, (place) => filters.floors.includes(place.floorId))) &&
      (filters.rooms.length === 0 || anyPlace(item, (place) => filters.rooms.includes(place.roomId))) &&
      (filters.categories.length === 0 ||
        anyPlace(item, (place) => filters.categories.includes(place.categoryKey))) &&
      item.name.toLowerCase().includes(query),
  );
}

const byName = (a: ListItem, b: ListItem) => a.name.localeCompare(b.name, 'sv');

export function buildSections(items: ListItem[], sort: SortKey): Section[] {
  if (sort === 'name-asc') return [{ title: null, data: [...items].sort(byName) }];
  if (sort === 'name-desc') return [{ title: null, data: [...items].sort((a, b) => byName(b, a)) }];

  if (sort === 'price-asc' || sort === 'price-desc') {
    const direction = sort === 'price-asc' ? 1 : -1;
    const sorted = [...items].sort((a, b) => {
      if (a.price === null && b.price === null) return byName(a, b);
      if (a.price === null) return 1; // pris saknas hamnar alltid sist
      if (b.price === null) return -1;
      return (a.price - b.price) * direction || byName(a, b);
    });
    return [{ title: null, data: sorted }];
  }

  // Kategorivis: varje sak ligger under sin första kategori (i bokstavsordning)
  const groups = new Map<string, Section>();
  for (const item of [...items].sort(byName)) {
    const first = [...item.places].sort((a, b) => a.categoryName.localeCompare(b.categoryName, 'sv'))[0];
    const key = first?.categoryKey ?? '';
    const title = first?.categoryName ?? NO_CATEGORY;
    if (!groups.has(key)) groups.set(key, { title, data: [] });
    groups.get(key)!.data.push(item);
  }

  const direction = sort === 'category-asc' ? 1 : -1;
  return [...groups.values()].sort((a, b) => {
    if (a.title === NO_CATEGORY) return 1; // "Utan kategori" alltid sist
    if (b.title === NO_CATEGORY) return -1;
    return (a.title as string).localeCompare(b.title as string, 'sv') * direction;
  });
}