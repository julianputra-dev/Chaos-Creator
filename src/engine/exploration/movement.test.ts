import { describe, expect, it } from 'vitest';
import { outskirtsForestMap, starterVillageMap } from '../../data/maps';
import { useGameStore } from '../../stores/useGameStore';
import { attemptMove, isWithinMapBounds } from './movement';

describe('Fase 1B: Movement, Collision & Portal Engine', () => {
  it('moves freely on walkable path and grass tiles', () => {
    const start = { x: 9, y: 9 }; // path in starterVillage
    const res = attemptMove(starterVillageMap, start, 'right');

    expect(res.moved).toBe(true);
    expect(res.mapId).toBe('starter_village');
    expect(res.position).toEqual({ x: 10, y: 9 });
    expect(res.facing).toBe('right');
    expect(res.portalTriggered).toBeNull();
  });

  it('blocks movement when colliding with tree, house, water, or map bounds', () => {
    // Tree collision: (1, 1) moving up hits tree at (1, 0)
    const hitTree = attemptMove(starterVillageMap, { x: 1, y: 1 }, 'up');
    expect(hitTree.moved).toBe(false);
    expect(hitTree.position).toEqual({ x: 1, y: 1 });
    expect(hitTree.facing).toBe('up');

    // House collision: (3, 3) moving up hits house at (3, 2)
    const hitHouse = attemptMove(starterVillageMap, { x: 3, y: 3 }, 'up');
    expect(hitHouse.moved).toBe(false);
    expect(hitHouse.position).toEqual({ x: 3, y: 3 });
    expect(hitHouse.facing).toBe('up');

    // Water collision: (2, 11) moving down hits water at (2, 12)
    const hitWater = attemptMove(starterVillageMap, { x: 2, y: 11 }, 'down');
    expect(hitWater.moved).toBe(false);
    expect(hitWater.position).toEqual({ x: 2, y: 11 });
    expect(hitWater.facing).toBe('down');

    // Map bounds check
    expect(isWithinMapBounds(starterVillageMap, { x: -1, y: 0 })).toBe(false);
    expect(
      isWithinMapBounds(starterVillageMap, {
        x: starterVillageMap.width,
        y: 0,
      }),
    ).toBe(false);
    const hitEdge = attemptMove(starterVillageMap, { x: 0, y: 0 }, 'left');
    expect(hitEdge.moved).toBe(false);
    expect(hitEdge.position).toEqual({ x: 0, y: 0 });
  });

  it('teleports player from Desa Awal to Hutan Pinggiran and back to exact spawn', () => {
    // Step right from (21, 9) into portal at (22, 9) in Desa Awal
    const toForest = attemptMove(starterVillageMap, { x: 21, y: 9 }, 'right');
    expect(toForest.moved).toBe(true);
    expect(toForest.portalTriggered).not.toBeNull();
    expect(toForest.mapId).toBe('outskirts_forest');
    expect(toForest.position).toEqual({ x: 2, y: 9 });

    // Step left from (2, 9) into portal at (1, 9) in Hutan Pinggiran
    const backToVillage = attemptMove(
      outskirtsForestMap,
      toForest.position,
      'left',
    );
    expect(backToVillage.moved).toBe(true);
    expect(backToVillage.portalTriggered).not.toBeNull();
    expect(backToVillage.mapId).toBe('starter_village');
    expect(backToVillage.position).toEqual({ x: 21, y: 9 });
  });

  it('updates useGameStore cleanly via movePlayer()', () => {
    useGameStore.getState().startNewGame();
    const initialPos = useGameStore.getState().playerPosition;

    const moveRes = useGameStore.getState().movePlayer('right');
    expect(moveRes.moved).toBe(true);
    expect(useGameStore.getState().playerPosition).toEqual({
      x: initialPos.x + 1,
      y: initialPos.y,
    });
    expect(useGameStore.getState().playerFacing).toBe('right');

    // Reset back to TITLE_SCREEN
    useGameStore.getState().setScene('TITLE_SCREEN');
  });
});
