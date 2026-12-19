import { create } from 'zustand';
import type { GameScene } from '../types/game';

interface GameStoreState {
  currentScene: GameScene;
  setScene: (scene: GameScene) => void;
}

export const useGameStore = create<GameStoreState>((set) => ({
  currentScene: 'TITLE_SCREEN',
  setScene: (scene) => set({ currentScene: scene }),
}));
