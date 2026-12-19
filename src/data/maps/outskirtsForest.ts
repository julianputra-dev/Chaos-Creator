import { parseTileLayout, type GameMap } from '../../types/map';

// Legenda: '.' = rumput, '=' = jalan, '~' = air, 'T' = pohon, 'H' = rumah/pos jaga, 'P' = portal
const OUTSKIRTS_FOREST_LAYOUT: readonly string[] = [
  'TTTTTTTTTTTTTTTTTTTTTTTT',
  'TTT...T.......~~~....TTT',
  'TT....T..T....~~~.....TT',
  'T.............~~~..HH..T',
  'T...T....======~...HH..T',
  'T........=....=~...=..TT',
  'T...TT...=....======...T',
  'T........=....~~~......T',
  'T........=....~~~..T...T',
  'PP========....~~~......T',
  'T........=....~~~......T',
  'T..T.....=....~~~..TT..T',
  'T........=....~~~......T',
  'T.....====....~~~......T',
  'T.....=.......~~~~.....T',
  'TT..T.=..T.....~~~~...TT',
  'TTT...=...T.....~~~..TTT',
  'TTTTTTTTTTTTTTTTTTTTTTTT',
];

export const outskirtsForestMap: GameMap = {
  id: 'outskirts_forest',
  name: 'Hutan Pinggiran',
  subtitle: 'Hutan berkabut di timur Desa Awal',
  tileSize: 16,
  width: 24,
  height: 18,
  spawn: { x: 2, y: 9 },
  tiles: parseTileLayout(OUTSKIRTS_FOREST_LAYOUT),
  portals: [
    {
      id: 'forest_to_village_edge',
      x: 0,
      y: 9,
      targetMapId: 'starter_village',
      targetX: 21,
      targetY: 9,
      label: 'Kembali ke Desa Awal',
    },
    {
      id: 'forest_to_village_west',
      x: 1,
      y: 9,
      targetMapId: 'starter_village',
      targetX: 21,
      targetY: 9,
      label: 'Kembali ke Desa Awal',
    },
  ],
  npcs: [],
};
