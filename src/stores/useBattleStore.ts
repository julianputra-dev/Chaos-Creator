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
  activeEncounterId: string | null;
  startBattle: (
    playerInput: PlayerBattleInput,
    monsterIds: readonly string[],
    encounterId?: string | null,
  ) => void;
  performPlayerAction: (
    type: BattleActionType,
    skillId?: string,
    rng?: () => number,
  ) => void;
  runEnemyTurn: (rng?: () => number) => void;
  clearBattle: () => void;
}

export const useBattleStore = create<BattleStoreState>((set, get) => ({
  battle: null,
  activeEncounterId: null,

  startBattle: (playerInput, monsterIds, encounterId = null) => {
    const battle = createBattle(playerInput, monsterIds);
    set({
      battle,
      activeEncounterId: encounterId,
    });
  },

  performPlayerAction: (type, skillId, rng = Math.random) => {
    const { battle } = get();
    if (!battle || battle.phase !== 'AWAITING_ACTION') return;
    if (battle.activeUnitId !== battle.player.id) return;

    const nextBattle = executeAction(
      battle,
      {
        actorId: battle.player.id,
        type,
        skillId,
      },
      rng,
    );

    set({ battle: nextBattle });
  },

  runEnemyTurn: (rng = Math.random) => {
    const { battle } = get();
    if (!battle || battle.phase !== 'AWAITING_ACTION') return;
    if (!battle.activeUnitId || battle.activeUnitId === battle.player.id) {
      return;
    }

    const nextBattle = executeEnemyTurn(battle, rng);
    set({ battle: nextBattle });
  },

  clearBattle: () =>
    set({
      battle: null,
      activeEncounterId: null,
    }),
}));
