import { supabase } from '@/lib/supabase';

// En rad i "Aktuella rum": rummet, kategorin och (för produkter) antalet
export type RoomLine = { id: string; room: string; category: string | null; amount?: number };

export type ProductDetails = {
  id: string;
  name: string;
  price: number | null; // pris per enhet
  unit: string;
  store: string | null;
  link: string | null;
  image: string | null;
  description: string;
  status: string; // placeringarna kan ha olika status, vi visar den första (som söksidan)
  amount: number;
  categories: string[];
  rooms: RoomLine[];
};

export type ServiceDetails = {
  id: string;
  name: string;
  quotePrice: number;
  finalPrice: number | null;
  contractor: string | null;
  phone: string | null;
  email: string | null;
  description: string;
  startDate: string | null;
  endDate: string | null;
  status: string;
  rooms: RoomLine[];
};

type PlacementRow = {
  id: string;
  amount?: number;
  status?: string;
  categories: { category_name: string; rooms: { room_name: string } | null } | null;
};

const PLACEMENT = 'categories(category_name, rooms(room_name))';

const toRoomLine = (row: PlacementRow, withAmount: boolean): RoomLine => ({
  id: row.id,
  room: row.categories?.rooms?.room_name ?? 'Okänt rum',
  category: row.categories?.category_name ?? null,
  amount: withAmount ? Number(row.amount) : undefined,
});

// ---- Hämta ------------------------------------------------------------------
export async function fetchProductDetails(projectId: string, id: string): Promise<ProductDetails> {
  const { data, error } = await supabase
    .from('products')
    .select(
      `id, name, price, unit, store, link, product_image, product_desc, product_placements(id, amount, status, ${PLACEMENT})`,
    )
    .eq('id', id)
    .eq('project_id', projectId)
    .single();

  if (error) throw error;

  const row = data as unknown as {
    id: string;
    name: string;
    price: number | null;
    unit: string;
    store: string | null;
    link: string | null;
    product_image: string | null;
    product_desc: string | null;
    product_placements: PlacementRow[];
  };
  const placements = row.product_placements ?? [];

  return {
    id: row.id,
    name: row.name,
    price: row.price == null ? null : Number(row.price),
    unit: row.unit,
    store: row.store,
    link: row.link,
    image: row.product_image,
    description: row.product_desc ?? '',
    status: placements[0]?.status ?? 'förslag',
    amount: placements.reduce((sum, p) => sum + Number(p.amount), 0),
    categories: [...new Set(placements.map((p) => p.categories?.category_name).filter(Boolean) as string[])],
    rooms: placements.map((p) => toRoomLine(p, true)),
  };
}

export async function fetchServiceDetails(projectId: string, id: string): Promise<ServiceDetails> {
  const { data, error } = await supabase
    .from('services')
    .select(
      `id, name, quote_price, final_price, contractor, phone_nr, email, service_desc, start_date, end_date, status, service_placements(id, ${PLACEMENT})`,
    )
    .eq('id', id)
    .eq('project_id', projectId)
    .single();

  if (error) throw error;

  const row = data as unknown as {
    id: string;
    name: string;
    quote_price: number;
    final_price: number | null;
    contractor: string | null;
    phone_nr: string | null;
    email: string | null;
    service_desc: string | null;
    start_date: string | null;
    end_date: string | null;
    status: string;
    service_placements: PlacementRow[];
  };

  return {
    id: row.id,
    name: row.name,
    quotePrice: Number(row.quote_price),
    finalPrice: row.final_price == null ? null : Number(row.final_price),
    contractor: row.contractor,
    phone: row.phone_nr,
    email: row.email,
    description: row.service_desc ?? '',
    startDate: row.start_date,
    endDate: row.end_date,
    status: row.status,
    rooms: (row.service_placements ?? []).map((p) => toRoomLine(p, false)),
  };
}

// ---- Ändra --------------------------------------------------------------------
/** Status sparas per placering, så vi sätter samma status på alla produktens placeringar. */
export async function updateProductStatus(id: string, status: string) {
  const { data, error } = await supabase.from('product_placements').update({ status }).eq('product_id', id).select('id');
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Statusen kunde inte ändras.');
}

export async function updateServiceStatus(projectId: string, id: string, status: string) {
  const { error } = await supabase
    .from('services')
    .update({ status })
    .eq('id', id)
    .eq('project_id', projectId)
    .select('id')
    .single();
  if (error) throw error;
}

export async function updateDescription(kind: 'product' | 'service', projectId: string, id: string, text: string) {
  const table = kind === 'product' ? 'products' : 'services';
  const column = kind === 'product' ? 'product_desc' : 'service_desc';

  const { error } = await supabase
    .from(table)
    .update({ [column]: text.trim() === '' ? null : text })
    .eq('id', id)
    .eq('project_id', projectId)
    .select('id')
    .single();
  if (error) throw error;
}

// ---- Visning -------------------------------------------------------------------
export const formatKr = (value: number) => `${Math.round(value * 100) / 100} kr`.replace(/^[\d.]+/, (n) =>
  Number(n).toLocaleString('sv-SE'),
);

/** Länkar från användare öppnas bara om de är vanliga webbadresser. */
export function safeHttpUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}

export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

export function formatPeriod(start: string | null, end: string | null): string {
  const part = (value: string) => {
    const date = new Date(value);
    return { day: date.getDate(), month: MONTHS[date.getMonth()], year: date.getFullYear() };
  };

  if (!start && !end) return 'Ej planerad';
  const s = start ? part(start) : null;
  const e = end ? part(end) : null;

  if (s && e) {
    if (s.year === e.year && s.month === e.month) {
      return s.day === e.day ? `${s.day} ${s.month} ${s.year}` : `${s.day}–${e.day} ${s.month} ${s.year}`;
    }
    if (s.year === e.year) return `${s.day} ${s.month} – ${e.day} ${e.month} ${e.year}`;
    return `${s.day} ${s.month} ${s.year} – ${e.day} ${e.month} ${e.year}`;
  }
  const only = (s ?? e)!;
  return `${only.day} ${only.month} ${only.year}`;
}