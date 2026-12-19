import { create } from 'zustand';
import { getMapById, starterVillageMap } from '../data/maps';
import { resolveNpcDialogue } from '../data/story/chapter1Dialogues';
import {
  CHAPTER1_QUESTS,
  getQuestDefinition,
  QUEST_IDS,
} from '../data/story/chapter1Quests';
import { attemptMove, type MoveResult } from '../engine/exploration/movement';
import {
  createInitialStoryState,
  processNpcTalk,
} from '../engine/quest/QuestEngine';
import type { DialogueScript, NpcEntity } from '../types/dialogue';
import type { GameScene } from '../types/game';
import type { Direction, MapId, TilePosition } from '../types/map';
import type { StoryState } from '../types/quest';

interface GameStoreState {
  currentScene: GameScene;
  currentMapId: MapId;
  playerPosition: TilePosition;
  playerFacing: Direction;
  lastTransitionLabel: string | null;
  activeDialogue: DialogueScript | null;
  dialogueLineIndex: number;
  activeNpcId: string | null;
  story: StoryState;
  questNotification: string | null;
  setScene: (scene: GameScene) => void;
  startNewGame: () => void;
  movePlayer: (direction: Direction) => MoveResult;
  startDialogue: (npc: NpcEntity) => boolean;
  advanceDialogue: () => void;
  closeDialogue: () => void;
  clearQuestNotification: () => void;
}

function createDefaultStory(): StoryState {
  return createInitialStoryState(CHAPTER1_QUESTS, [QUEST_IDS.FIRST_STEPS]);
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
  story: createDefaultStory(),
  questNotification: null,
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
      story: createDefaultStory(),
      questNotification: null,
    }),
  movePlayer: (direction) => {
    const { currentScene, currentMapId, playerPosition, playerFacing } = get();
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
    const script = resolveNpcDialogue(npc, get().story);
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
    const { activeDialogue, dialogueLineIndex, activeNpcId, story } = get();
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
      return;
    }

    // Dialog selesai -> proses progres quest & storyFlags jika berbicara dengan NPC
    let nextStory = story;
    let notification = get().questNotification;

    if (activeNpcId) {
      const questResult = processNpcTalk(story, activeNpcId, CHAPTER1_QUESTS);
      nextStory = questResult.story;

      const latestStartedId = questResult.startedQuestIds[0];
      const latestCompletedId = questResult.completedQuestIds[0];

      if (latestStartedId) {
        const startedDef = getQuestDefinition(latestStartedId);
        if (startedDef) {
          notification = `Quest Baru: ${startedDef.title}`;
        }
      } else if (latestCompletedId) {
        const completedDef = getQuestDefinition(latestCompletedId);
        if (completedDef) {
          notification = `Quest Selesai: ${completedDef.title}`;
        }
      }
    }

    set({
      currentScene: 'EXPLORATION',
      activeDialogue: null,
      dialogueLineIndex: 0,
      activeNpcId: null,
      story: nextStory,
      questNotification: notification,
    });
  },
  closeDialogue: () =>
    set({
      currentScene: 'EXPLORATION',
      activeDialogue: null,
      dialogueLineIndex: 0,
      activeNpcId: null,
    }),
  clearQuestNotification: () => set({ questNotification: null }),
}));
