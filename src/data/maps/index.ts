import type { GameMap, MapId } from '../../types/map';
import { outskirtsForestMap } from './outskirtsForest';
import { starterVillageMap } from './starterVillage';

export const MAPS: Record<MapId, GameMap> = {
  starter_village: starterVillageMap,
  outskirts_forest: outskirtsForestMap,
};

export function getMapById(mapId: MapId): GameMap {
  return MAPS[mapId];
}

export { starterVillageMap, outskirtsForestMap };
