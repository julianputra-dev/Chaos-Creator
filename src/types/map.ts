import type { MonsterDefinition } from './combat';
import type { NpcEntity } from './dialogue';

export type TileType = 'grass' | 'path' | 'water' | 'tree' | 'house' | 'portal';

export type MapId = 'starter_village' | 'outskirts_forest';

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface TilePosition {
  x: number;
  y: number;
}

export interface Portal {
  id: string;
  x: number;
  y: number;
  targetMapId: MapId;
  targetX: number;
  targetY: number;
  label: string;
}

export interface MapEncounter {
  id: string;
  name: string;
  spriteId: MonsterDefinition['spriteId'];
  position: TilePosition;
  monsterIds: readonly string[];
}

export interface GameMap {
  id: MapId;
  name: string;
  subtitle: string;
  tileSize: number;
  width: number;
  height: number;
  spawn: TilePosition;
  tiles: readonly (readonly TileType[])[];
  portals: readonly Portal[];
  npcs: readonly NpcEntity[];
  encounters: readonly MapEncounter[];
}

export const SOLID_TILES: ReadonlySet<TileType> = new Set<TileType>([
  'water',
  'tree',
  'house',
]);

export function isTileSolid(tile: TileType): boolean {
  return SOLID_TILES.has(tile);
}

const TILE_CHAR_MAP: Record<string, TileType> = {
  '.': 'grass',
  '=': 'path',
  '~': 'water',
  'T': 'tree',
  'H': 'house',
  'P': 'portal',
};

/**
 * Helper data-driven untuk mengonversi layout ASCII peta menjadi matriks TileType[][].
 */
export function parseTileLayout(rows: readonly string[]): TileType[][] {
  return rows.map((row, rowIndex) =>
    Array.from(row).map((char, colIndex) => {
      const tile = TILE_CHAR_MAP[char];
      if (!tile) {
        throw new Error(
          `Karakter tile tidak dikenal '${char}' pada baris ${rowIndex}, kolom ${colIndex}`,
        );
      }
      return tile;
    }),
  );
}
