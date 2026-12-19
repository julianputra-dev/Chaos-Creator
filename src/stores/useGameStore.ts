import { create } from 'zustand';
import { starterVillageMap } from '../data/maps';
import type { GameScene } from '../types/game';
import type { MapId, TilePosition } from '../types/map';

interface GameStoreState {
  currentScene: GameScene;
  currentMapId: MapId;
  playerPosition: TilePosition;
  setScene: (scene: GameScene) => void;
  startNewGame: () => void;
}

export const useGameStore = create<GameStoreState>((set) => ({
  currentScene: 'TITLE_SCREEN',
  currentMapId: 'starter_village',
  playerPosition: { ...starterVillageMap.spawn },
  setScene: (scene) => set({ currentScene: scene }),
  startNewGame: () =>
    set({
      currentScene: 'EXPLORATION',
      currentMapId: starterVillageMap.id,
      playerPosition: { ...starterVillageMap.spawn },
    }),
}));
