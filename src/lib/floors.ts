import type { FloorDropdownData } from '@/components/dropdowns/floor-dropdown';
import { supabase } from '@/lib/supabase';

type FloorRow = {
  id: string;
  floor_number: number;
  is_basement: boolean;
  rooms: {
    id: string;
    room_name: string;
    size_m2: number | null;
    categories: { product_placements: { product_id: string }[] }[];
  }[];
};

/** Projektets våningar med sina rum, i den form som FloorDropdown vill ha dem. */
export async function fetchFloors(projectId: string): Promise<FloorDropdownData[]> {
  const { data, error } = await supabase
    .from('floors')
    .select(
      'id, floor_number, is_basement, rooms(id, room_name, size_m2, categories(product_placements(product_id)))',
    )
    .eq('project_id', projectId);

  if (error) throw error;

  return ((data ?? []) as unknown as FloorRow[])
    // Vanliga våningar först i nummerordning, källaren sist
    .sort((a, b) => Number(a.is_basement) - Number(b.is_basement) || a.floor_number - b.floor_number)
    .map((floor) => ({
      id: floor.id,
      floor_number: floor.floor_number,
      is_basement: floor.is_basement,
      rooms: [...(floor.rooms ?? [])]
        .sort((a, b) => a.room_name.localeCompare(b.room_name, 'sv'))
        .map((room) => ({
          id: room.id,
          room_name: room.room_name,
          size_m2: room.size_m2 == null ? null : Number(room.size_m2),
          // Samma produkt kan ligga i flera kategorier, så räkna unika produkter
          productCount: new Set(
            (room.categories ?? []).flatMap((category) =>
              (category.product_placements ?? []).map((placement) => placement.product_id),
            ),
          ).size,
        })),
    }));
}