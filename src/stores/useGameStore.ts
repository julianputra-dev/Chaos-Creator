import { create } from 'zustand';
import { getMapById, starterVillageMap } from '../data/maps';
import { attemptMove, type MoveResult } from '../engine/exploration/movement';
import type { GameScene } from '../types/game';
import type { Direction, MapId, TilePosition } from '../types/map';

interface GameStoreState {
  currentScene: GameScene;
  currentMapId: MapId;
  playerPosition: TilePosition;
  playerFacing: Direction;
  lastTransitionLabel: string | null;
  setScene: (scene: GameScene) => void;
  startNewGame: () => void;
  movePlayer: (direction: Direction) => MoveResult;
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  currentScene: 'TITLE_SCREEN',
  currentMapId: 'starter_village',
  playerPosition: { ...starterVillageMap.spawn },
  playerFacing: 'down',
  lastTransitionLabel: null,
  setScene: (scene) => set({ currentScene: scene }),
  startNewGame: () =>
    set({
      currentScene: 'EXPLORATION',
      currentMapId: starterVillageMap.id,
      playerPosition: { ...starterVillageMap.spawn },
      playerFacing: 'down',
      lastTransitionLabel: null,
    }),
  movePlayer: (direction) => {
    const { currentMapId, playerPosition } = get();
    const currentMap = getMapById(currentMapId);
    const result = attemptMove(currentMap, playerPosition, direction);

    set({
      currentMapId: result.mapId,
      playerPosition: result.position,
      playerFacing: result.facing,
      lastTransitionLabel: result.portalTriggered
        ? result.portalTriggered.label
        : get().lastTransitionLabel,
    });

    return result;
  },
}));
