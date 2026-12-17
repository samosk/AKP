import { supabase } from '@/lib/supabase';

export type ItemKind = 'product' | 'service';

export type Placement = {
  id: string;
  roomId: string | null;
  categoryName: string | null;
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
      id: string;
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
    'categories(category_name, rooms(id, room_name, floors(floor_number, is_basement)))';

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
      roomId: room?.id ?? null,
      categoryName: row.categories?.category_name ?? null,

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

// Inkludera även rum utan kategorier eller placeringar.
export async function fetchPlacementFloors(projectId: string): Promise<{
  id: string;
  floor_number: number;
  is_basement: boolean;
  rooms: {
    id: string;
    room_name: string;
    room_type: string | null;
    categories: { id: string; category_name: string }[];
  }[];
}[]> {
  const { data, error } = await supabase
    .from('floors')
    .select('id, floor_number, is_basement, rooms(id, room_name, room_type, categories(id, category_name))')
    .eq('project_id', projectId)
    .order('is_basement')
    .order('floor_number')
    .order('room_name', { referencedTable: 'rooms' });

  if (error) throw error;
  return data ?? [];
}

// Nya produktplaceringar saknar databas-id tills de sparas.
export async function savePlacements(
  projectId: string,
  itemId: string,
  kind: ItemKind,
  original: Placement[],
  updated: Placement[],
  deleteItem = false,
  additions: { roomId: string; categoryName: string; amount: number }[] = []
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
        old.roomId === row.roomId &&
        old.categoryName === row.categoryName &&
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

  const categoryChanges = updated.filter(row =>
    row.categoryName !== originalById.get(row.id)?.categoryName
  );
  const pending: {
    placementId?: string;
    roomId: string;
    name: string;
    amount: number;
    categoryId?: string;
  }[] = [];
  if (additions.length || categoryChanges.length) {
    if (kind !== 'product' || deleteItem) {
      throw new Error('Kan inte lägga till produktplaceringar.');
    }
    const floors = await fetchPlacementFloors(projectId);
    const rooms = new Map(floors.flatMap(floor =>
      floor.rooms.map(room => [room.id, room] as const)
    ));
    const occupied = new Set(current.map(row => row.roomId));
    for (const row of [...additions, ...categoryChanges]) {
      const { roomId, categoryName, amount } = row;
      const placementId = 'id' in row ? row.id : undefined;
      const room = roomId && rooms.get(roomId);
      const name = categoryName?.trim();
      if (!room || !name || !Number.isFinite(amount) || amount <= 0) {
        throw new Error('Kontrollera rum, kategori och antal.');
      }
      if (placementId) {
        if (originalById.get(placementId)?.roomId !== roomId) {
          throw new Error('Placeringen tillhör ett annat rum.');
        }
        if (original.some(other => other.roomId === roomId && other.id !== placementId &&
          other.categoryName?.trim().toLocaleLowerCase('sv') === name.toLocaleLowerCase('sv'))) {
          throw new Error('Produkten finns redan i den kategorin.');
        }
      } else if (occupied.has(roomId)) {
        throw new Error('Produkten finns redan i rummet.');
      }
      occupied.add(roomId);
      const category = room.categories.find(c =>
        c.category_name.trim().toLocaleLowerCase('sv') === name.toLocaleLowerCase('sv')
      );
      if (pending.some(item => item.roomId === roomId &&
        item.name.toLocaleLowerCase('sv') === name.toLocaleLowerCase('sv'))) {
        throw new Error('Välj olika kategorier för placeringarna i samma rum.');
      }
      pending.push({ placementId, roomId, name, amount, categoryId: category?.id });
    }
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

  if (updated.length === 0 && pending.length === 0) {
    throw new Error(
      'Bekräfta borttagning av hela posten först.'
    );
  }

  try {
    const categoryIds = new Map<string, string>();
    if (pending.length) {
      const inserts = [];
      for (const row of pending) {
        let categoryId = row.categoryId;
        if (!categoryId) {
          const { data, error } = await supabase
            .from('categories')
            .insert({ room_id: row.roomId, category_name: row.name })
            .select('id')
            .single();
          if (error) throw error;
          categoryId = data.id;
        }
        if (!categoryId) throw new Error('Kategorin saknar id.');
        if (row.placementId) {
          categoryIds.set(row.placementId, categoryId);
        } else {
          inserts.push({ product_id: itemId, category_id: categoryId, amount: row.amount });
        }
      }
      if (inserts.length) {
        const { error } = await supabase.from('product_placements').insert(inserts);
        if (error) throw error;
      }
    }

    // Spara antal och kategori tillsammans på den befintliga placeringen.
    if (kind === 'product') {
      for (const row of updated) {
        const old = originalById.get(row.id)!;

        const categoryId = categoryIds.get(row.id);
        if (row.amount === old.amount && !categoryId) continue;

        const { error } = await supabase
          .from('product_placements')
          .update({
            amount: row.amount,
            ...(categoryId ? { category_id: categoryId } : {}),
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
