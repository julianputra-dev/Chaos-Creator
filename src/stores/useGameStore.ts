import { create } from 'zustand';
import { getMapById, starterVillageMap } from '../data/maps';
import { getDialogueById } from '../data/story/chapter1Dialogues';
import { attemptMove, type MoveResult } from '../engine/exploration/movement';
import type { DialogueScript, NpcEntity } from '../types/dialogue';
import type { GameScene } from '../types/game';
import type { Direction, MapId, TilePosition } from '../types/map';

interface GameStoreState {
  currentScene: GameScene;
  currentMapId: MapId;
  playerPosition: TilePosition;
  playerFacing: Direction;
  lastTransitionLabel: string | null;
  activeDialogue: DialogueScript | null;
  dialogueLineIndex: number;
  activeNpcId: string | null;
  setScene: (scene: GameScene) => void;
  startNewGame: () => void;
  movePlayer: (direction: Direction) => MoveResult;
  startDialogue: (npc: NpcEntity) => boolean;
  advanceDialogue: () => void;
  closeDialogue: () => void;
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  currentScene: 'TITLE_SCREEN',
  currentMapId: 'starter_village',
  playerPosition: { ...starterVillageMap.spawn },
  playerFacing: 'down',
  lastTransitionLabel: null,
  activeDialogue: null,
  dialogueLineIndex: 0,
  activeNpcId: null,
  setScene: (scene) => set({ currentScene: scene }),
  startNewGame: () =>
    set({
      currentScene: 'EXPLORATION',
      currentMapId: starterVillageMap.id,
      playerPosition: { ...starterVillageMap.spawn },
      playerFacing: 'down',
      lastTransitionLabel: null,
      activeDialogue: null,
      dialogueLineIndex: 0,
      activeNpcId: null,
    }),
  movePlayer: (direction) => {
    const { currentScene, currentMapId, playerPosition, playerFacing } = get();
    // Kunci pergerakan karakter saat berada di luar scene EXPLORATION (termasuk DIALOGUE)
    if (currentScene !== 'EXPLORATION') {
      return {
        moved: false,
        mapId: currentMapId,
        position: playerPosition,
        facing: playerFacing,
        portalTriggered: null,
      };
    }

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
  startDialogue: (npc) => {
    const script = getDialogueById(npc.dialogueId);
    if (!script || script.lines.length === 0) {
      return false;
    }
    set({
      currentScene: 'DIALOGUE',
      activeDialogue: script,
      dialogueLineIndex: 0,
      activeNpcId: npc.id,
    });
    return true;
  },
  advanceDialogue: () => {
    const { activeDialogue, dialogueLineIndex } = get();
    if (!activeDialogue) {
      set({
        currentScene: 'EXPLORATION',
        dialogueLineIndex: 0,
        activeNpcId: null,
      });
      return;
    }

    const nextIndex = dialogueLineIndex + 1;
    if (nextIndex < activeDialogue.lines.length) {
      set({ dialogueLineIndex: nextIndex });
    } else {
      set({
        currentScene: 'EXPLORATION',
        activeDialogue: null,
        dialogueLineIndex: 0,
        activeNpcId: null,
      });
    }
  },
  closeDialogue: () =>
    set({
      currentScene: 'EXPLORATION',
      activeDialogue: null,
      dialogueLineIndex: 0,
      activeNpcId: null,
    }),
}));
