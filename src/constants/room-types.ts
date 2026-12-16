// Tillfällig lista tills vi bestämt rumstyperna. Ändra här, formuläret följer med.
// `wet` fyller i rooms.wet_room automatiskt, så att användaren slipper fråga om det.
export const ROOM_TYPES = [
  { value: 'kök', label: 'Kök', wet: true },
  { value: 'badrum', label: 'Badrum', wet: true },
  { value: 'toalett', label: 'Toalett', wet: true },
  { value: 'tvättstuga', label: 'Tvättstuga', wet: true },
  { value: 'vardagsrum', label: 'Vardagsrum', wet: false },
  { value: 'sovrum', label: 'Sovrum', wet: false },
  { value: 'hall', label: 'Hall', wet: false },
  { value: 'arbetsrum', label: 'Arbetsrum', wet: false },
  { value: 'förråd', label: 'Förråd', wet: false },
  { value: 'annat', label: 'Annat', wet: false },
] as const;

export type RoomTypeValue = (typeof ROOM_TYPES)[number]['value'];