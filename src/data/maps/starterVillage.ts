import { parseTileLayout, type GameMap } from '../../types/map';
import { STARTER_VILLAGE_NPCS } from '../story/chapter1Dialogues';

// Legenda: '.' = rumput, '=' = jalan, '~' = air, 'T' = pohon, 'H' = rumah, 'P' = portal
const STARTER_VILLAGE_LAYOUT: readonly string[] = [
  'TTTTTTTTTTTTTTTTTTTTTTTT',
  'T..HHH....T..HHH...T...T',
  'T..HHH.......HHH.......T',
  'T...=.........=........T',
  'T...===========........T',
  'T........=.............T',
  'T.T......=.....HHH.....T',
  'T........=.....HHH.....T',
  'T........=......=......T',
  'T....=================PP',
  'T....=....=............T',
  'T....=....=....T.......T',
  'T.~~~~....=............T',
  'T.~~~~~...=....T..T....T',
  'T.~~~~~...===..........T',
  'T..~~~.................T',
  'T..T.........T....T....T',
  'TTTTTTTTTTTTTTTTTTTTTTTT',
];

export const starterVillageMap: GameMap = {
  id: 'starter_village',
  name: 'Desa Awal',
  subtitle: 'Desa tenang tempat petualangan Isekai dimulai',
  tileSize: 16,
  width: 24,
  height: 18,
  spawn: { x: 9, y: 9 },
  tiles: parseTileLayout(STARTER_VILLAGE_LAYOUT),
  portals: [
    {
      id: 'village_to_forest_north',
      x: 22,
      y: 9,
      targetMapId: 'outskirts_forest',
      targetX: 2,
      targetY: 9,
      label: 'Menuju Hutan Pinggiran',
    },
    {
      id: 'village_to_forest_edge',
      x: 23,
      y: 9,
      targetMapId: 'outskirts_forest',
      targetX: 2,
      targetY: 9,
      label: 'Menuju Hutan Pinggiran',
    },
  ],
  npcs: STARTER_VILLAGE_NPCS,
  encounters: [],
};
