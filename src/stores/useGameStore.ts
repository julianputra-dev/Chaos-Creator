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
  processEnemyDefeat,
  processNpcTalk,
} from '../engine/quest/QuestEngine';
import type { BattleRewards, CombatStats } from '../types/combat';
import type { DialogueScript, NpcEntity } from '../types/dialogue';
import type { GameScene } from '../types/game';
import type { Direction, MapId, TilePosition } from '../types/map';
import type { StoryState } from '../types/quest';
import { useBattleStore } from './useBattleStore';

export const DEFAULT_PLAYER_NAME = 'Kael';

export function createInitialPlayerStats(): CombatStats {
  return {
    hp: 80,
    maxHp: 80,
    mp: 30,
    maxMp: 30,
    atk: 18,
    def: 8,
    spd: 11,
  };
}

interface GameStoreState {
  currentScene: GameScene;
  currentMapId: MapId;
  playerName: string;
  playerStats: CombatStats;
  playerChaosGauge: number;
  playerPosition: TilePosition;
  playerFacing: Direction;
  defeatedEncounterIds: readonly string[];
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
  finishBattleVictory: (
    rewards: BattleRewards,
    remainingStats: CombatStats,
    remainingChaosGauge: number,
    encounterId: string | null,
  ) => void;
  finishBattleFlee: (
    remainingStats: CombatStats,
    remainingChaosGauge: number,
  ) => void;
  finishBattleDefeat: () => void;
  retryFromGameOver: () => void;
}

function createDefaultStory(): StoryState {
  return createInitialStoryState(CHAPTER1_QUESTS, [QUEST_IDS.FIRST_STEPS]);
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  currentScene: 'TITLE_SCREEN',
  currentMapId: 'starter_village',
  playerName: DEFAULT_PLAYER_NAME,
  playerStats: createInitialPlayerStats(),
  playerChaosGauge: 0,
  playerPosition: { ...starterVillageMap.spawn },
  playerFacing: 'down',
  defeatedEncounterIds: [],
  lastTransitionLabel: null,
  activeDialogue: null,
  dialogueLineIndex: 0,
  activeNpcId: null,
  story: createDefaultStory(),
  questNotification: null,

  setScene: (scene) => set({ currentScene: scene }),

  startNewGame: () => {
    useBattleStore.getState().clearBattle();
    set({
      currentScene: 'EXPLORATION',
      currentMapId: starterVillageMap.id,
      playerName: DEFAULT_PLAYER_NAME,
      playerStats: createInitialPlayerStats(),
      playerChaosGauge: 0,
      playerPosition: { ...starterVillageMap.spawn },
      playerFacing: 'down',
      defeatedEncounterIds: [],
      lastTransitionLabel: null,
      activeDialogue: null,
      dialogueLineIndex: 0,
      activeNpcId: null,
      story: createDefaultStory(),
      questNotification: null,
    });
  },

  movePlayer: (direction) => {
    const {
      currentScene,
      currentMapId,
      playerPosition,
      playerFacing,
      defeatedEncounterIds,
      playerName,
      playerStats,
      playerChaosGauge,
    } = get();

    if (currentScene !== 'EXPLORATION') {
      return {
        moved: false,
        mapId: currentMapId,
        position: playerPosition,
        facing: playerFacing,
        portalTriggered: null,
        encounterTriggered: null,
      };
    }

    const currentMap = getMapById(currentMapId);
    const result = attemptMove(
      currentMap,
      playerPosition,
      direction,
      defeatedEncounterIds,
    );

    if (result.encounterTriggered) {
      useBattleStore.getState().startBattle(
        {
          name: playerName,
          stats: { ...playerStats },
          chaosGauge: playerChaosGauge,
        },
        result.encounterTriggered.monsterIds,
        result.encounterTriggered.id,
      );

      set({
        currentScene: 'BATTLE',
        playerFacing: result.facing,
      });

      return result;
    }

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

  finishBattleVictory: (
    rewards,
    remainingStats,
    remainingChaosGauge,
    encounterId,
  ) => {
    const { story, defeatedEncounterIds } = get();

    let nextStory = story;
    let notification = get().questNotification;

    // Perbarui progres QuestEngine untuk setiap monster yang dikalahkan
    for (const monsterId of rewards.defeatedMonsterIds) {
      const res = processEnemyDefeat(nextStory, monsterId, 1, CHAPTER1_QUESTS);
      nextStory = res.story;
    }

    const slimeCount = rewards.defeatedMonsterIds.filter(
      (id) => id === 'slime',
    ).length;
    if (slimeCount > 0) {
      const trialQuest = nextStory.activeQuests.find(
        (q) => q.questId === QUEST_IDS.SLIME_TRIAL,
      );
      if (trialQuest) {
        const currentSlimes =
          trialQuest.objectiveProgress['defeat_forest_slimes'] ?? 0;
        notification =
          currentSlimes >= 3
            ? '3/3 Slime dikalahkan! Lapor kembali ke Aria di Desa Awal.'
            : `Progres Quest: Slime dikalahkan (${currentSlimes}/3)`;
      }
    }

    const nextDefeated =
      encounterId && !defeatedEncounterIds.includes(encounterId)
        ? [...defeatedEncounterIds, encounterId]
        : defeatedEncounterIds;

    useBattleStore.getState().clearBattle();
    set({
      currentScene: 'EXPLORATION',
      playerStats: { ...remainingStats },
      playerChaosGauge: remainingChaosGauge,
      defeatedEncounterIds: nextDefeated,
      story: nextStory,
      questNotification: notification,
    });
  },

  finishBattleFlee: (remainingStats, remainingChaosGauge) => {
    useBattleStore.getState().clearBattle();
    set({
      currentScene: 'EXPLORATION',
      playerStats: { ...remainingStats },
      playerChaosGauge: remainingChaosGauge,
    });
  },

  finishBattleDefeat: () => {
    useBattleStore.getState().clearBattle();
    set((state) => ({
      currentScene: 'GAME_OVER',
      playerStats: { ...state.playerStats, hp: 0 },
    }));
  },

  retryFromGameOver: () => {
    useBattleStore.getState().clearBattle();
    set((state) => ({
      currentScene: 'EXPLORATION',
      currentMapId: starterVillageMap.id,
      playerPosition: { ...starterVillageMap.spawn },
      playerFacing: 'down',
      playerStats: {
        ...state.playerStats,
        hp: state.playerStats.maxHp,
        mp: state.playerStats.maxMp,
      },
      playerChaosGauge: 0,
    }));
  },
}));
