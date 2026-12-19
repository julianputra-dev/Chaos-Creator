import {
  isTileSolid,
  type Direction,
  type GameMap,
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
}

const DIRECTION_DELTAS: Record<Direction, TilePosition> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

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

export function canWalkTo(map: GameMap, pos: TilePosition): boolean {
  if (!isWithinMapBounds(map, pos)) {
    return false;
  }
  const tile = map.tiles[pos.y]?.[pos.x];
  if (!tile) {
    return false;
  }
  return !isTileSolid(tile);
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
 * Pure game logic untuk memproses 1 langkah pergerakan karakter pada peta:
 * 1. Mengecek batas peta
 * 2. Mengecek kolisi tile solid (pohon, rumah, air)
 * 3. Mengecek pemicu portal perpindahan antar peta
 */
export function attemptMove(
  map: GameMap,
  currentPosition: TilePosition,
  direction: Direction,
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
    };
  }

  return {
    moved: true,
    mapId: map.id,
    position: nextPos,
    facing: direction,
    portalTriggered: null,
  };
}
