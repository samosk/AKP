import { supabase } from '@/lib/supabase';

// En del av en budget: ett rum (på projektsidan) eller en kategori (på rumssidan).
export type BudgetPart = {
  id: string;
  name: string;
  spent: number; // köpta produkter + färdiga tjänster
  planned: number; // favoritprodukter + planerade tjänster
  sold?: number; // vad sålda produkter gav tillbaka
  budget?: number | null; // rum har budget, kategorier har ingen
};

export function sumParts(parts: BudgetPart[]) {
  return parts.reduce(
    (total, part) => ({
      spent: total.spent + part.spent,
      planned: total.planned + part.planned,
      sold: total.sold + (part.sold ?? 0),
    }),
    { spent: 0, planned: 0, sold: 0 },
  );
}

type Cost = { spent: number; planned: number; sold: number };

export type RoomBudget = {
  id: string;
  name: string;
  budget: number | null;
  spent: number;
  planned: number;
  sold: number;
  categories: BudgetPart[];
};

export type ProjectBudget = {
  projectId: string;
  projectName: string;
  budget: number | null;
  sold: number;
  spent: number;
  planned: number;
  rooms: RoomBudget[];
  unplaced: Cost; // kostnader som inte ligger i något rum, räknas ändå med i totalen
};

// ---- Radtyper för de tre frågorna -------------------------------------------
type FloorRow = {
  floor_number: number;
  rooms: {
    id: string;
    room_name: string;
    budget: number | null;
    categories: { id: string; category_name: string }[];
  }[];
};

type ProductRow = {
  price: number | null;
  product_placements: {
    amount: number;
    status: string;
    category_id: string;
    sold_price: number | null;
  }[];
};

type ServiceRow = {
  quote_price: number;
  final_price: number | null;
  status: string;
  service_placements: { weight: number; category_id: string }[];
};

/**
 * Ren funktion utan databasanrop, så att den är lätt att testa.
 *  - Produkt: pris × antal per placering. köpt = spenderat, favorit = estimerat, förslag räknas inte.
 *    sålt räknas som spenderat (den köptes ju) och sold_price läggs till som sålt, så att
 *    nettokostnaden blir spenderat − sålt.
 *  - Tjänst: final_price, annars quote_price. färdigt = spenderat, planerad = estimerat.
 *    Fördelas på sina kategorier efter `weight`.
 */
export function computeBudget(input: {
  projectBudget: number | null;
  floors: FloorRow[];
  products: ProductRow[];
  services: ServiceRow[];
}): Omit<ProjectBudget, 'projectId' | 'projectName'> {
  // Sorteringen styr diagrammens färger, så den måste vara densamma varje gång
  const floors = [...input.floors].sort((a, b) => a.floor_number - b.floor_number);
  const rooms = floors.flatMap((floor) =>
    [...(floor.rooms ?? [])].sort((a, b) => a.room_name.localeCompare(b.room_name, 'sv')),
  );

  const costByCategory = new Map<string, Cost>();
  rooms.forEach((room) =>
    room.categories?.forEach((category) => costByCategory.set(category.id, { spent: 0, planned: 0, sold: 0 })),
  );
  const unplaced: Cost = { spent: 0, planned: 0, sold: 0 };

  function add(categoryId: string | null, kind: keyof Cost, amount: number) {
    const target = (categoryId && costByCategory.get(categoryId)) || unplaced;
    target[kind] += amount;
  }

  for (const product of input.products) {
    const price = product.price == null ? 0 : Number(product.price);
    for (const placement of product.product_placements ?? []) {
      const cost = price * Number(placement.amount);
      if (placement.status === 'köpt') add(placement.category_id, 'spent', cost);
      else if (placement.status === 'favorit') add(placement.category_id, 'planned', cost);
      else if (placement.status === 'sålt') {
        add(placement.category_id, 'spent', cost);
        add(placement.category_id, 'sold', Number(placement.sold_price ?? 0));
      }
    }
  }

  for (const service of input.services) {
    const kind: 'spent' | 'planned' | null =
      service.status === 'färdigt' ? 'spent' : service.status === 'planerad' ? 'planned' : null;
    if (!kind) continue;

    const cost = Number(service.final_price ?? service.quote_price);
    const placements = service.service_placements ?? [];

    if (placements.length === 0) {
      add(null, kind, cost);
      continue;
    }

    const totalWeight = placements.reduce((sum, p) => sum + Number(p.weight), 0);
    for (const placement of placements) {
      const share = totalWeight > 0 ? Number(placement.weight) / totalWeight : 1 / placements.length;
      add(placement.category_id, kind, cost * share);
    }
  }

  const roomBudgets: RoomBudget[] = rooms.map((room) => {
    const categories = [...(room.categories ?? [])]
      .sort((a, b) => a.category_name.localeCompare(b.category_name, 'sv'))
      .map((category) => ({
        id: category.id,
        name: category.category_name,
        ...(costByCategory.get(category.id) as Cost),
      }));
    const { spent, planned, sold } = sumParts(categories);

    return {
      id: room.id,
      name: room.room_name,
      budget: room.budget == null ? null : Number(room.budget),
      spent,
      planned,
      sold,
      categories,
    };
  });

  const roomTotals = sumParts(roomBudgets);

  return {
    budget: input.projectBudget,
    sold: roomTotals.sold + unplaced.sold,
    spent: roomTotals.spent + unplaced.spent,
    planned: roomTotals.planned + unplaced.planned,
    rooms: roomBudgets,
    unplaced,
  };
}

export async function fetchProjectBudget(projectId: string): Promise<ProjectBudget> {
  const [project, floors, products, services] = await Promise.all([
    supabase.from('projects').select('name, budget').eq('id', projectId).single(),
    supabase
      .from('floors')
      .select('floor_number, rooms(id, room_name, budget, categories(id, category_name))')
      .eq('project_id', projectId),
    supabase
      .from('products')
      .select('price, product_placements(amount, status, category_id, sold_price)')
      .eq('project_id', projectId),
    supabase
      .from('services')
      .select('quote_price, final_price, status, service_placements(weight, category_id)')
      .eq('project_id', projectId),
  ]);

  const failure = project.error ?? floors.error ?? products.error ?? services.error;
  if (failure) throw failure;
  if (!project.data) throw new Error('Projektet hittades inte');

  const budget = computeBudget({
    projectBudget: project.data.budget == null ? null : Number(project.data.budget),
    floors: (floors.data ?? []) as unknown as FloorRow[],
    products: (products.data ?? []) as unknown as ProductRow[],
    services: (services.data ?? []) as unknown as ServiceRow[],
  });
  return { ...budget, projectId, projectName: project.data.name };
}
