import { supabase } from '@/lib/supabase';

export type NewRoom = {
  floorId: string;
  roomType: string;
  roomName: string;
  wetRoom: boolean; // krävs i databasen, härled ur rumstypen eller fråga användaren
  budget: number | null;
  sizeM2: number | null;
  heightCm: number | null;
};

export type Floor = { id: string; floor_number: number; is_basement: boolean };

/** Våningarna i ett projekt, till rullistan "Våning". */
export async function getFloors(projectId: string): Promise<Floor[]> {
  const { data, error } = await supabase
    .from('floors')
    .select('id, floor_number, is_basement')
    .eq('project_id', projectId)
    .order('floor_number');

  if (error) throw error;
  return data as Floor[];
}

/** Skapar en våning, t.ex. "Våning 1" i ett projekt som inte har någon än. */
export async function createFloor(projectId: string, floorNumber: number, isBasement = false) {
  const { data, error } = await supabase
    .from('floors')
    .insert({ project_id: projectId, floor_number: floorNumber, is_basement: isBasement })
    .select('id')
    .single();

  if (error) throw error;
  return data;
}

/** Skapar rummet på vald våning och ger tillbaka det nya radens id. */
export async function createRoom(room: NewRoom) {
  const { data, error } = await supabase
    .from('rooms')
    .insert({
      floor_id: room.floorId,
      room_type: room.roomType,
      room_name: room.roomName,
      wet_room: room.wetRoom,
      budget: room.budget,
      size_m2: room.sizeM2,
      height_cm: room.heightCm === null ? null : Math.round(room.heightCm), // height_cm är int4
    })
    .select('id')
    .single();

  if (error) throw error;
  return data;
}

/** Tomt fält ger null. Ogiltigt värde ger undefined, så att formuläret kan visa ett fel. Accepterar "12,5". */
export function parseOptionalNumber(text: string): number | null | undefined {
  const trimmed = text.trim();
  if (trimmed === '') return null;

  const value = Number(trimmed.replace(',', '.'));
  return Number.isFinite(value) && value >= 0 ? value : undefined;
}