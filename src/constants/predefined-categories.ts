const COMMON_CATEGORIES = [
  'Golv',
  'Väggar',
  'Tak',
  'Belysning',
  'Elinstallation',
];

export const PREDEFINED_CATEGORIES: Record<string, string[]> = {
  kök: [
    'Köksstomme',
    'Köksluckor',
    'Bänkskivor',
    'Vitvaror',
    'Diskho',
    'VVS',
    'Förvaring',
  ],

  badrum: [
    'Kakel',
    'Klinker',
    'Dusch',
    'Badkar',
    'Toalett',
    'Handfat',
    'Badrumsmöbler',
    'VVS',
  ],

  sovrum: [
    'Möbler',
    'Förvaring',
    'Garderober',
    'Inredning',
  ],

  vardagsrum: [
    'Möbler',
    'Förvaring',
    'Inredning',
  ],

  hall: [
    'Förvaring',
    'Garderober',
    'Inredning',
  ],

  tvättstuga: [
    'Vitvaror',
    'VVS',
    'Förvaring',
    'Bänkskivor',
  ],

  kontor: [
    'Möbler',
    'Förvaring',
    'Inredning',
  ],

  garage: [
    'Förvaring',
    'Verktyg',
    'Garageport',
  ],

  övrigt: [
    'Förvaring',
    'Inredning',
  ],
};

export function getPredefinedCategories(
  roomType: string
): string[] {
  const type = roomType.trim().toLowerCase();

  const roomCategories =
    PREDEFINED_CATEGORIES[type] ??
    PREDEFINED_CATEGORIES.övrigt;

  return [
    ...new Set([
      ...roomCategories,
      ...COMMON_CATEGORIES,
      'Övrigt',
    ]),
  ];
}