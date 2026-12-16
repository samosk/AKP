import { supabase } from '@/lib/supabase';

export type ItemKind = 'product' | 'service';

export type Placement = {
  id: string;
  roomName: string;
  amount: number;
};

type PlacementRow = {
  id: string;
  amount?: number;
  weight?: number;
  categories: {
    category_name: string;
    rooms: {
      room_name: string;
      floors: {
        floor_number: number;
        is_basement: boolean;
      } | null;
    } | null;
  } | null;
};

type ItemRow = {
  id: string;
  product_placements?: PlacementRow[];
  service_placements?: PlacementRow[];
};

// Hämtar placeringar för en produkt eller tjänst.
export async function fetchPlacements(
  projectId: string,
  itemId: string,
  kind: ItemKind
): Promise<Placement[]> {
  const relation =
    'categories(category_name, rooms(room_name, floors(floor_number, is_basement)))';

  const query = kind === 'product'
    ? supabase
        .from('products')
        .select(
          `id, product_placements(id, amount, ${relation})`
        )
    : supabase
        .from('services')
        .select(
          `id, service_placements(id, weight, ${relation})`
        );

  const { data, error } = await query
    .eq('id', itemId)
    .eq('project_id', projectId)
    .single();

  if (error) throw error;

  const item = data as unknown as ItemRow;

  const rows = (
    kind === 'product'
      ? item.product_placements
      : item.service_placements
  ) ?? [];

  return rows.map(row => {
    const room = row.categories?.rooms;
    const floor = room?.floors;

    return {
      id: row.id,

      roomName: [
        room?.room_name ?? 'Okänt rum',
        floor
          ? floor.is_basement
            ? 'Källare'
            : `Vån ${floor.floor_number}`
          : null,
        row.categories?.category_name,
      ].filter(Boolean).join(' · '),

      amount: Number(
        kind === 'product'
          ? row.amount
          : row.weight ?? 1
      ),
    };
  });
}

// Sparar ändrade och borttagna placeringar.
export async function savePlacements(
  projectId: string,
  itemId: string,
  kind: ItemKind,
  original: Placement[],
  updated: Placement[],
  deleteItem = false
): Promise<{ deleted: boolean }> {
  // Kontrollera att placeringarna inte ändrats av någon
  // annan projektmedlem sedan modalen öppnades.
  const current = await fetchPlacements(
    projectId,
    itemId,
    kind
  );

  const same =
    current.length === original.length &&
    current.every(row =>
      original.some(old =>
        old.id === row.id &&
        old.amount === row.amount
      )
    );

  if (!same) {
    throw new Error(
      'Placeringarna har ändrats. Stäng modalen och öppna den igen.'
    );
  }

  const originalById = new Map(
    original.map(row => [row.id, row])
  );

  if (
    new Set(updated.map(row => row.id)).size !== updated.length ||
    updated.some(row =>
      !originalById.has(row.id) ||
      (
        kind === 'product' &&
        (!Number.isFinite(row.amount) || row.amount <= 0)
      )
    )
  ) {
    throw new Error('Ogiltiga placeringar.');
  }

  // Ta bort hela produkten eller tjänsten.
  // Körs endast efter en extra bekräftelse.
  if (deleteItem) {
    if (updated.length > 0) {
      throw new Error(
        'Alla placeringar måste vara borttagna.'
      );
    }

    const table =
      kind === 'product' ? 'products' : 'services';

    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', itemId)
      .eq('project_id', projectId)
      .select('id')
      .single();

    if (error) throw error;

    return { deleted: true };
  }

  if (updated.length === 0) {
    throw new Error(
      'Bekräfta borttagning av hela posten först.'
    );
  }

  try {
    // Uppdaterar endast produktplaceringar vars antal
    // faktiskt har ändrats.
    if (kind === 'product') {
      for (const row of updated) {
        const old = originalById.get(row.id)!;

        if (row.amount === old.amount) continue;

        const { error } = await supabase
          .from('product_placements')
          .update({
            amount: row.amount,
          })
          .eq('id', row.id)
          .eq('product_id', itemId)
          .eq('amount', old.amount)
          .select('id')
          .single();

        if (error) throw error;
      }
    }

    // Identifierar placeringarna som tagits bort.
    const remainingIds = new Set(
      updated.map(row => row.id)
    );

    const removedIds = original
      .filter(row => !remainingIds.has(row.id))
      .map(row => row.id);

    if (removedIds.length > 0) {
      const table =
        kind === 'product'
          ? 'product_placements'
          : 'service_placements';

      const itemColumn =
        kind === 'product'
          ? 'product_id'
          : 'service_id';

      const { data, error } = await supabase
        .from(table)
        .delete()
        .eq(itemColumn, itemId)
        .in('id', removedIds)
        .select('id');

      if (error) throw error;

      if (data.length !== removedIds.length) {
        throw new Error(
          'Alla placeringar kunde inte tas bort.'
        );
      }
    }
  } catch (e) {
    const message =
      (e as { message?: string }).message ??
      'Kunde inte spara.';

    throw new Error(
      message +
      ' Vissa ändringar kan ha sparats. Stäng och öppna modalen igen.'
    );
  }

  return { deleted: false };
}