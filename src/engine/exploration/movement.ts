import type { NpcEntity } from '../../types/dialogue';
import {
  isTileSolid,
  type Direction,
  type GameMap,
  type MapEncounter,
  type MapId,
  type Portal,
  type TilePosition,
} from '../../types/map';

export interface MoveResult {
  moved: boolean;
  mapId: MapId;
  position: TilePosition;
  facing: Direction;
  portalTriggered: Portal | null;
  encounterTriggered: MapEncounter | null;
}

const DIRECTION_DELTAS: Record<Direction, TilePosition> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const ALL_DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

export function isWithinMapBounds(
  map: GameMap,
  pos: TilePosition,
): boolean {
  return (
    pos.x >= 0 &&
    pos.y >= 0 &&
    pos.x < map.width &&
    pos.y < map.height
  );
}

export function findNpcAt(
  map: GameMap,
  pos: TilePosition,
): NpcEntity | null {
  return (
    map.npcs.find(
      (npc) => npc.position.x === pos.x && npc.position.y === pos.y,
    ) ?? null
  );
}

export function findEncounterAt(
  map: GameMap,
  pos: TilePosition,
  defeatedEncounterIds: readonly string[] = [],
): MapEncounter | null {
  return (
    map.encounters.find(
      (enc) =>
        !defeatedEncounterIds.includes(enc.id) &&
        enc.position.x === pos.x &&
        enc.position.y === pos.y,
    ) ?? null
  );
}

export function canWalkTo(map: GameMap, pos: TilePosition): boolean {
  if (!isWithinMapBounds(map, pos)) {
    return false;
  }
  const tile = map.tiles[pos.y]?.[pos.x];
  if (!tile) {
    return false;
  }
  if (isTileSolid(tile)) {
    return false;
  }
  if (findNpcAt(map, pos)) {
    return false;
  }
  return true;
}

export function findPortalAt(
  map: GameMap,
  pos: TilePosition,
): Portal | null {
  return (
    map.portals.find((portal) => portal.x === pos.x && portal.y === pos.y) ??
    null
  );
}

/**
 * Mencari NPC yang bisa diajak bicara:
 * Prioritas 1: tepat di depan arah hadap pemain.
 * Prioritas 2: NPC yang berada di tile bersebelahan (atas/bawah/kiri/kanan).
 */
export function findInteractableNpc(
  map: GameMap,
  playerPosition: TilePosition,
  facing: Direction,
): NpcEntity | null {
  const frontDelta = DIRECTION_DELTAS[facing];
  const frontNpc = findNpcAt(map, {
    x: playerPosition.x + frontDelta.x,
    y: playerPosition.y + frontDelta.y,
  });
  if (frontNpc) {
    return frontNpc;
  }

  for (const dir of ALL_DIRECTIONS) {
    if (dir === facing) continue;
    const delta = DIRECTION_DELTAS[dir];
    const adjacentNpc = findNpcAt(map, {
      x: playerPosition.x + delta.x,
      y: playerPosition.y + delta.y,
    });
    if (adjacentNpc) {
      return adjacentNpc;
    }
  }

  return null;
}

/**
 * Pure game logic untuk memproses 1 langkah pergerakan karakter pada peta:
 * 1. Mengecek batas peta
 * 2. Mengecek kolisi tile solid (pohon, rumah, air) dan kolisi NPC
 * 3. Mengecek pemicu portal perpindahan antar peta
 * 4. Mengecek sentuhan encounter monster yang terlihat di peta
 */
export function attemptMove(
  map: GameMap,
  currentPosition: TilePosition,
  direction: Direction,
  defeatedEncounterIds: readonly string[] = [],
): MoveResult {
  const delta = DIRECTION_DELTAS[direction];
  const nextPos: TilePosition = {
    x: currentPosition.x + delta.x,
    y: currentPosition.y + delta.y,
  };

  if (!canWalkTo(map, nextPos)) {
    return {
      moved: false,
      mapId: map.id,
      position: currentPosition,
      facing: direction,
      portalTriggered: null,
      encounterTriggered: null,
    };
  }

  const portal = findPortalAt(map, nextPos);
  if (portal) {
    return {
      moved: true,
      mapId: portal.targetMapId,
      position: { x: portal.targetX, y: portal.targetY },
      facing: direction,
      portalTriggered: portal,
      encounterTriggered: null,
    };
  }

  const encounter = findEncounterAt(map, nextPos, defeatedEncounterIds);
  if (encounter) {
    // Karakter tetap berada di posisi aman sebelum tile monster agar saat kabur tidak langsung memicu ulang
    return {
      moved: false,
      mapId: map.id,
      position: currentPosition,
      facing: direction,
      portalTriggered: null,
      encounterTriggered: encounter,
    };
  }

  return {
    moved: true,
    mapId: map.id,
    position: nextPos,
    facing: direction,
    portalTriggered: null,
    encounterTriggered: null,
  };
}
