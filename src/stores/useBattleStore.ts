import { create } from 'zustand';
import {
  createBattle,
  executeAction,
  executeEnemyTurn,
} from '../engine/combat/CombatEngine';
import type {
  BattleActionType,
  BattleState,
  PlayerBattleInput,
} from '../types/combat';

/** Jeda animasi/baca AI musuh agar combat log nyaman dibaca (tempo santai). */
export const ENEMY_TURN_DELAY_MS = 600;

interface BattleStoreState {
  battle: BattleState | null;
  selectedTargetId: string | null;
  activeEncounterId: string | null;
  startBattle: (
    playerInput: PlayerBattleInput,
    monsterIds: readonly string[],
    encounterId?: string | null,
  ) => void;
  selectTarget: (enemyId: string) => void;
  performPlayerAction: (
    type: BattleActionType,
    skillId?: string,
    rng?: () => number,
  ) => void;
  runEnemyTurn: (rng?: () => number) => void;
  clearBattle: () => void;
}

function resolveValidTargetId(
  battle: BattleState,
  currentTargetId: string | null,
): string | null {
  if (
    currentTargetId &&
    battle.enemies.some((e) => e.id === currentTargetId && e.alive)
  ) {
    return currentTargetId;
  }
  return battle.enemies.find((e) => e.alive)?.id ?? null;
}

export const useBattleStore = create<BattleStoreState>((set, get) => ({
  battle: null,
  selectedTargetId: null,
  activeEncounterId: null,

  startBattle: (playerInput, monsterIds, encounterId = null) => {
    const battle = createBattle(playerInput, monsterIds);
    const firstAliveEnemy = battle.enemies.find((e) => e.alive)?.id ?? null;
    set({
      battle,
      selectedTargetId: firstAliveEnemy,
      activeEncounterId: encounterId,
    });
  },

  selectTarget: (enemyId) => {
    const { battle } = get();
    if (!battle) return;
    const isAlive = battle.enemies.some((e) => e.id === enemyId && e.alive);
    if (isAlive) {
      set({ selectedTargetId: enemyId });
    }
  },

  performPlayerAction: (type, skillId, rng = Math.random) => {
    const { battle, selectedTargetId } = get();
    if (!battle || battle.phase !== 'AWAITING_ACTION') return;
    if (battle.activeUnitId !== battle.player.id) return;

    const targetId =
      resolveValidTargetId(battle, selectedTargetId) ?? undefined;

    const nextBattle = executeAction(
      battle,
      {
        actorId: battle.player.id,
        type,
        targetId,
        skillId,
      },
      rng,
    );

    set({
      battle: nextBattle,
      selectedTargetId: resolveValidTargetId(nextBattle, selectedTargetId),
    });
  },

  runEnemyTurn: (rng = Math.random) => {
    const { battle, selectedTargetId } = get();
    if (!battle || battle.phase !== 'AWAITING_ACTION') return;
    if (!battle.activeUnitId || battle.activeUnitId === battle.player.id) {
      return;
    }

    const nextBattle = executeEnemyTurn(battle, rng);
    set({
      battle: nextBattle,
      selectedTargetId: resolveValidTargetId(nextBattle, selectedTargetId),
    });
  },

  clearBattle: () =>
    set({
      battle: null,
      selectedTargetId: null,
      activeEncounterId: null,
    }),
}));
