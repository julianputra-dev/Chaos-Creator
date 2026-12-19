import { describe, expect, it } from 'vitest';
import {
  MAPS,
  outskirtsForestMap,
  starterVillageMap,
} from '../data/maps';
import { Camera } from '../renderer/Camera';
import { useGameStore } from '../stores/useGameStore';
import { isTileSolid, type TileType } from '../types/map';

describe('Fase 1A: Tilemap Data & Camera', () => {
  it('ensures starterVillage and outskirtsForest have valid dimensions and required tile varieties', () => {
    const requiredTiles: TileType[] = ['grass', 'path', 'water', 'tree', 'house', 'portal'];

    for (const map of [starterVillageMap, outskirtsForestMap]) {
      expect(map.tiles).toHaveLength(map.height);
      const foundTiles = new Set<TileType>();

      for (const row of map.tiles) {
        expect(row).toHaveLength(map.width);
        for (const tile of row) {
          foundTiles.add(tile);
        }
      }

      for (const expectedTile of requiredTiles) {
        expect(foundTiles.has(expectedTile)).toBe(true);
      }

      // Spawn point must be walkable
      const spawnTile = map.tiles[map.spawn.y]?.[map.spawn.x];
      expect(spawnTile).toBeDefined();
      expect(spawnTile ? isTileSolid(spawnTile) : true).toBe(false);

      // Portals must point to valid existing maps
      expect(map.portals.length).toBeGreaterThan(0);
      for (const portal of map.portals) {
        expect(MAPS[portal.targetMapId]).toBeDefined();
      }
    }
  });

  it('clamps Camera coordinates to map bounds using integer pixels', () => {
    const camera = new Camera(320, 180);
    const mapPixelWidth = starterVillageMap.width * starterVillageMap.tileSize; // 384
    const mapPixelHeight = starterVillageMap.height * starterVillageMap.tileSize; // 288

    // Top-left clamp
    camera.follow(0, 0, mapPixelWidth, mapPixelHeight);
    expect(camera.x).toBe(0);
    expect(camera.y).toBe(0);

    // Bottom-right clamp
    camera.follow(mapPixelWidth, mapPixelHeight, mapPixelWidth, mapPixelHeight);
    expect(camera.x).toBe(mapPixelWidth - 320);
    expect(camera.y).toBe(mapPixelHeight - 180);

    // Integer check
    camera.follow(153.7, 121.3, mapPixelWidth, mapPixelHeight);
    expect(Number.isInteger(camera.x)).toBe(true);
    expect(Number.isInteger(camera.y)).toBe(true);
  });

  it('transitions from TITLE_SCREEN to EXPLORATION on Desa Awal via startNewGame()', () => {
    useGameStore.getState().setScene('TITLE_SCREEN');
    expect(useGameStore.getState().currentScene).toBe('TITLE_SCREEN');

    useGameStore.getState().startNewGame();
    const state = useGameStore.getState();
    expect(state.currentScene).toBe('EXPLORATION');
    expect(state.currentMapId).toBe('starter_village');
    expect(state.playerPosition).toEqual(starterVillageMap.spawn);

    // Reset back to TITLE_SCREEN for clean isolation
    useGameStore.getState().setScene('TITLE_SCREEN');
  });
});
