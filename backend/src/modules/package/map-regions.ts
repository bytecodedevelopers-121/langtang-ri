/**
 * The regions drawn on the home page's map of Nepal. Each needs a shape, so they aren't editable:
 * the shapes are in map-regions.ts in the frontend and the admin. A test in the admin checks that all three match.
 */
export const MAP_REGIONS = [
  'dolpo',
  'api-saipal',
  'humla',
  'mustang',
  'annapurna',
  'langtang',
  'rolwaling',
  'everest',
  'makalu',
  'kanchenjunga',
  'chitwan',
  'lumbini',
  'dhorpatan',
  'bardia',
] as const;
