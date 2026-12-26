import { getItemDefinition } from '../../data/items';
import { getMonsterDefinition } from '../../data/monsters';
import { getSkillDefinition } from '../../data/skills';
import type {
  BattleAction,
  BattleRewards,
  BattleState,
  CombatLogEntry,
  Combatant,
  PlayerBattleInput,
  SkillDefinition,
} from '../../types/combat';
import type { InventoryEntry } from '../../types/item';
import { calculateEffectiveStats } from '../progression/equipmentStats';
import {
  addItemToInventory,
  useConsumableOnStats,
} from '../progression/inventory';
import {
  calculateDamage,
  calculateFleeChance,
  CHAOS_GAIN_ON_ATTACK,
  CHAOS_GAIN_ON_DAMAGE_TAKEN,
  CHAOS_GAIN_ON_DEFEND,
  clampChaosGauge,
  DEFEND_MP_RECOVERY,
} from './damageFormula';
import { chooseEnemyAction } from './enemyAI';

const DEFAULT_PLAYER_ID = 'player';
const SUFFIX_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

function cloneCombatant(unit: Combatant): Combatant {
  return {
    ...unit,
    stats: { ...unit.stats },
  };
}

function getAllUnits(player: Combatant, enemies: readonly Combatant[]): Combatant[] {
  return [player, ...enemies];
}

function findUnitById(
  player: Combatant,
  enemies: readonly Combatant[],
  id: string,
): Combatant | undefined {
  if (player.id === id) return player;
  return enemies.find((e) => e.id === id);
}

/**
 * Menghitung urutan giliran (Turn Order) berdasarkan SPD tertinggi ke terendah.
 * Jika SPD sama, protagonis mendapat prioritas lebih dulu.
 */
export function computeTurnOrder(
  player: Combatant,
  enemies: readonly Combatant[],
): string[] {
  const livingUnits = getAllUnits(player, enemies).filter((u) => u.alive);

  return livingUnits
    .map((unit, index) => ({ unit, index }))
    .sort((a, b) => {
      if (b.unit.stats.spd !== a.unit.stats.spd) {
        return b.unit.stats.spd - a.unit.stats.spd;
      }
      if (a.unit.isPlayer !== b.unit.isPlayer) {
        return a.unit.isPlayer ? -1 : 1;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.unit.id);
}

/**
 * Memeriksa apakah aktor memiliki MP dan Chaos Gauge yang cukup untuk menggunakan skill.
 */
export function canUseSkill(
  actor: Combatant,
  skill: SkillDefinition,
): boolean {
  return (
    actor.stats.mp >= skill.mpCost && actor.chaosGauge >= skill.chaosCost
  );
}

function calculateBattleRewards(
  enemies: readonly Combatant[],
  rng: () => number,
): BattleRewards {
  let exp = 0;
  let gold = 0;
  const defeatedMonsterIds: string[] = [];
  let droppedItems: InventoryEntry[] = [];

  for (const enemy of enemies) {
    const def = getMonsterDefinition(enemy.definitionId);
    exp += def.expReward;
    gold += def.goldReward;
    defeatedMonsterIds.push(def.id);

    for (const drop of def.lootTable) {
      if (rng() < drop.chance) {
        droppedItems = addItemToInventory(
          droppedItems,
          drop.itemId,
          drop.quantity ?? 1,
        );
      }
    }
  }

  return { exp, gold, defeatedMonsterIds, droppedItems };
}

function applyDamageToUnit(unit: Combatant, damage: number): Combatant {
  const nextHp = Math.max(0, unit.stats.hp - damage);
  const nextChaos = unit.isPlayer
    ? clampChaosGauge(
      unit.chaosGauge + CHAOS_GAIN_ON_DAMAGE_TAKEN,
      unit.maxChaosGauge,
    )
    : unit.chaosGauge;

  return {
    ...unit,
    stats: {
      ...unit.stats,
      hp: nextHp,
    },
    chaosGauge: nextChaos,
    alive: nextHp > 0,
  };
}

function startTurnForUnit(
  state: BattleState,
  unitId: string,
  turnIndex: number,
  turnOrder: readonly string[],
  turnNumber: number,
): BattleState {
  // TURN_START: reset status isDefending untuk unit yang baru memulai gilirannya
  const nextPlayer =
    state.player.id === unitId
      ? { ...state.player, isDefending: false }
      : state.player;
  const nextEnemies = state.enemies.map((e) =>
    e.id === unitId ? { ...e, isDefending: false } : e,
  );

  return {
    ...state,
    phase: 'AWAITING_ACTION',
    turnNumber,
    player: nextPlayer,
    enemies: nextEnemies,
    turnOrder,
    activeTurnIndex: turnIndex,
    activeUnitId: unitId,
  };
}

function advanceToNextTurn(state: BattleState): BattleState {
  // Cari unit hidup berikutnya pada ronde saat ini
  for (let i = state.activeTurnIndex + 1; i < state.turnOrder.length; i++) {
    const candidateId = state.turnOrder[i];
    if (!candidateId) continue;
    const candidate = findUnitById(state.player, state.enemies, candidateId);
    if (candidate && candidate.alive) {
      return startTurnForUnit(
        state,
        candidate.id,
        i,
        state.turnOrder,
        state.turnNumber,
      );
    }
  }

  // Ronde selesai -> mulai ronde baru dan hitung ulang Turn Order berdasarkan SPD
  const nextTurnNumber = state.turnNumber + 1;
  const nextTurnOrder = computeTurnOrder(state.player, state.enemies);
  const firstUnitId = nextTurnOrder[0];

  if (!firstUnitId) {
    return {
      ...state,
      phase: 'DEFEAT',
      activeUnitId: null,
    };
  }

  return startTurnForUnit(
    state,
    firstUnitId,
    0,
    nextTurnOrder,
    nextTurnNumber,
  );
}

/**
 * Fase INIT -> TURN_START -> AWAITING_ACTION:
 * Membangun BattleState awal dari data protagonis dan daftar ID monster (1-3 musuh).
 */
export function createBattle(
  playerInput: PlayerBattleInput,
  monsterIds: readonly string[],
): BattleState {
  if (monsterIds.length === 0) {
    throw new Error('Pertarungan membutuhkan minimal 1 monster.');
  }

  const effectivePlayerStats = playerInput.equipped
    ? calculateEffectiveStats(playerInput.stats, playerInput.equipped)
    : { ...playerInput.stats };

  const player: Combatant = {
    id: playerInput.id ?? DEFAULT_PLAYER_ID,
    definitionId: 'protagonist',
    name: playerInput.name,
    isPlayer: true,
    stats: effectivePlayerStats,
    chaosGauge: clampChaosGauge(
      playerInput.chaosGauge ?? 0,
      playerInput.maxChaosGauge ?? 100,
    ),
    maxChaosGauge: playerInput.maxChaosGauge ?? 100,
    isDefending: false,
    alive: effectivePlayerStats.hp > 0,
  };

  // Hitung jumlah duplikat monster agar nama seperti "Slime A", "Slime B" mudah dibaca
  const idCounts = new Map<string, number>();
  for (const id of monsterIds) {
    idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
  }
  const seenCounts = new Map<string, number>();

  const enemies: Combatant[] = monsterIds.map((monsterId, index) => {
    const def = getMonsterDefinition(monsterId);
    const total = idCounts.get(monsterId) ?? 1;
    const seen = seenCounts.get(monsterId) ?? 0;
    seenCounts.set(monsterId, seen + 1);

    const suffix = total > 1 ? ` ${SUFFIX_LETTERS[seen] ?? seen + 1}` : '';

    return {
      id: `enemy_${index}_${def.id}`,
      definitionId: def.id,
      name: `${def.name}${suffix}`,
      isPlayer: false,
      stats: { ...def.stats },
      chaosGauge: 0,
      maxChaosGauge: 100,
      isDefending: false,
      alive: def.stats.hp > 0,
    };
  });

  const turnOrder = computeTurnOrder(player, enemies);
  const firstUnitId = turnOrder[0] ?? null;

  const initState: BattleState = {
    phase: 'INIT',
    turnNumber: 1,
    player,
    enemies,
    inventory: (playerInput.inventory ?? []).map((entry) => ({ ...entry })),
    turnOrder,
    activeTurnIndex: 0,
    activeUnitId: firstUnitId,
    log: [
      {
        turn: 1,
        actorName: 'Sistem',
        message: `Pertarungan dimulai melawan ${enemies.map((e) => e.name).join(', ')}!`,
        kind: 'system',
      },
    ],
    rewards: null,
  };

  if (!firstUnitId) {
    return { ...initState, phase: 'DEFEAT' };
  }

  return startTurnForUnit(initState, firstUnitId, 0, turnOrder, 1);
}

/**
 * Menjalankan 1 aksi pada fase AWAITING_ACTION -> RESOLVE_ACTION -> CHECK_END.
 * Sepenuhnya tanpa countdown timer (Classic Turn-Based santai).
 */
export function executeAction(
  state: BattleState,
  action: BattleAction,
  rng: () => number = Math.random,
): BattleState {
  if (state.phase !== 'AWAITING_ACTION') {
    throw new Error(
      `Tidak dapat menjalankan aksi pada fase '${state.phase}'.`,
    );
  }

  if (action.actorId !== state.activeUnitId) {
    throw new Error(
      `Bukan giliran '${action.actorId}' (giliran aktif: '${state.activeUnitId}').`,
    );
  }

  let nextPlayer = cloneCombatant(state.player);
  let nextEnemies = state.enemies.map(cloneCombatant);
  let nextInventory: InventoryEntry[] = state.inventory.map((entry) => ({
    ...entry,
  }));
  const nextLog: CombatLogEntry[] = [...state.log];

  const actor = findUnitById(nextPlayer, nextEnemies, action.actorId);
  if (!actor || !actor.alive) {
    throw new Error(`Unit aktif '${action.actorId}' tidak valid atau sudah gugur.`);
  }

  const updateActor = (updated: Combatant) => {
    if (updated.isPlayer) {
      nextPlayer = updated;
    } else {
      nextEnemies = nextEnemies.map((e) => (e.id === updated.id ? updated : e));
    }
  };

  const resolveSingleTarget = (preferredId?: string): Combatant | undefined => {
    if (actor.isPlayer) {
      if (preferredId) {
        const explicit = nextEnemies.find((e) => e.id === preferredId && e.alive);
        if (explicit) return explicit;
      }
      return nextEnemies.find((e) => e.alive);
    }
    return nextPlayer.alive ? nextPlayer : undefined;
  };

  // --- RESOLVE_ACTION ---
  if (action.type === 'ATTACK') {
    const target = resolveSingleTarget(action.targetId);
    if (target) {
      const powerMultiplier = action.enemyPattern?.powerMultiplier ?? 1.0;
      const moveLabel = action.enemyPattern?.name ?? 'serangan biasa';
      const damage = calculateDamage({
        attackerAtk: actor.stats.atk,
        defenderDef: target.stats.def,
        powerMultiplier,
        isTargetDefending: target.isDefending,
        rng,
      });

      const damagedTarget = applyDamageToUnit(target, damage);
      if (damagedTarget.isPlayer) {
        nextPlayer = damagedTarget;
      } else {
        nextEnemies = nextEnemies.map((e) =>
          e.id === damagedTarget.id ? damagedTarget : e,
        );
      }

      if (actor.isPlayer) {
        updateActor({
          ...nextPlayer,
          chaosGauge: clampChaosGauge(
            nextPlayer.chaosGauge + CHAOS_GAIN_ON_ATTACK,
            nextPlayer.maxChaosGauge,
          ),
        });
      }

      nextLog.push({
        turn: state.turnNumber,
        actorName: actor.name,
        message: `${actor.name} melancarkan ${moveLabel} ke ${target.name} sebesar ${damage} damage!`,
        kind: 'damage',
      });
    }
  } else if (action.type === 'ITEM') {
    if (!actor.isPlayer) {
      throw new Error('Hanya protagonis yang dapat menggunakan aksi ITEM.');
    }
    if (!action.itemId) {
      throw new Error('itemId wajib diisi saat menggunakan aksi ITEM.');
    }

    const item = getItemDefinition(action.itemId);
    const useResult = useConsumableOnStats(
      nextPlayer.stats,
      nextInventory,
      action.itemId,
    );

    nextPlayer = {
      ...nextPlayer,
      stats: useResult.stats,
    };
    nextInventory = useResult.inventory;

    const restoredParts: string[] = [];
    if (useResult.hpRestored > 0) {
      restoredParts.push(`${useResult.hpRestored} HP`);
    }
    if (useResult.mpRestored > 0) {
      restoredParts.push(`${useResult.mpRestored} MP`);
    }

    const effectText =
      restoredParts.length > 0
        ? `memulihkan ${restoredParts.join(' & ')}`
        : 'tetapi HP/MP sudah penuh';

    nextLog.push({
      turn: state.turnNumber,
      actorName: nextPlayer.name,
      message: `${nextPlayer.name} menggunakan ${item.name} dan ${effectText}!`,
      kind: 'heal',
    });
  } else if (action.type === 'DEFEND') {
    const recoveredMp = Math.min(
      actor.stats.maxMp,
      actor.stats.mp + (actor.isPlayer ? DEFEND_MP_RECOVERY : 0),
    );
    const nextChaos = actor.isPlayer
      ? clampChaosGauge(
        actor.chaosGauge + CHAOS_GAIN_ON_DEFEND,
        actor.maxChaosGauge,
      )
      : actor.chaosGauge;

    updateActor({
      ...actor,
      isDefending: true,
      stats: {
        ...actor.stats,
        mp: recoveredMp,
      },
      chaosGauge: nextChaos,
    });

    const moveLabel = action.enemyPattern?.name ?? 'posisi bertahan';
    nextLog.push({
      turn: state.turnNumber,
      actorName: actor.name,
      message: actor.isPlayer
        ? `${actor.name} mengambil posisi bertahan! Damage masuk berkurang 50% (+${DEFEND_MP_RECOVERY} MP, +${CHAOS_GAIN_ON_DEFEND} Chaos).`
        : `${actor.name} menggunakan ${moveLabel} dan bersiap menahan serangan!`,
      kind: 'status',
    });
  } else if (action.type === 'FLEE') {
    if (!actor.isPlayer) {
      throw new Error('Hanya protagonis yang dapat memilih aksi FLEE.');
    }

    const livingEnemies = nextEnemies.filter((e) => e.alive);
    const avgEnemySpd =
      livingEnemies.length > 0
        ? livingEnemies.reduce((sum, e) => sum + e.stats.spd, 0) /
        livingEnemies.length
        : 0;
    const fleeChance = calculateFleeChance(nextPlayer.stats.spd, avgEnemySpd);

    if (rng() < fleeChance) {
      nextLog.push({
        turn: state.turnNumber,
        actorName: nextPlayer.name,
        message: `${nextPlayer.name} berhasil kabur dengan aman dari pertarungan!`,
        kind: 'system',
      });

      return {
        ...state,
        phase: 'FLED',
        player: nextPlayer,
        enemies: nextEnemies,
        inventory: nextInventory,
        activeUnitId: null,
        log: nextLog,
      };
    }

    nextLog.push({
      turn: state.turnNumber,
      actorName: nextPlayer.name,
      message: `${nextPlayer.name} mencoba kabur, tetapi gagal melepaskan diri!`,
      kind: 'info',
    });
  } else if (action.type === 'SKILL') {
    if (actor.isPlayer) {
      if (!action.skillId) {
        throw new Error('skillId wajib diisi saat protagonis menggunakan SKILL.');
      }
      const skill = getSkillDefinition(action.skillId);
      if (!canUseSkill(nextPlayer, skill)) {
        throw new Error(
          `Sumber daya tidak cukup untuk menggunakan '${skill.name}' (MP: ${nextPlayer.stats.mp}/${skill.mpCost}, Chaos: ${nextPlayer.chaosGauge}/${skill.chaosCost}).`,
        );
      }

      // Kurangi MP & Chaos Gauge lalu tambahkan chaosGainOnUse bila ada
      const nextMp = nextPlayer.stats.mp - skill.mpCost;
      const nextChaos = clampChaosGauge(
        nextPlayer.chaosGauge - skill.chaosCost + (skill.chaosGainOnUse ?? 0),
        nextPlayer.maxChaosGauge,
      );

      nextPlayer = {
        ...nextPlayer,
        stats: { ...nextPlayer.stats, mp: nextMp },
        chaosGauge: nextChaos,
      };

      if (skill.targetType === 'self' && skill.healAmount) {
        const beforeHp = nextPlayer.stats.hp;
        const healedHp = Math.min(
          nextPlayer.stats.maxHp,
          beforeHp + skill.healAmount,
        );
        const actualHeal = healedHp - beforeHp;
        nextPlayer = {
          ...nextPlayer,
          stats: { ...nextPlayer.stats, hp: healedHp },
        };

        nextLog.push({
          turn: state.turnNumber,
          actorName: nextPlayer.name,
          message: `${nextPlayer.name} menggunakan ${skill.name} dan memulihkan ${actualHeal} HP!`,
          kind: 'heal',
        });
      } else if (skill.targetType === 'all_enemies') {
        const hitSummary: string[] = [];
        nextEnemies = nextEnemies.map((enemy) => {
          if (!enemy.alive) return enemy;
          const damage = calculateDamage({
            attackerAtk: nextPlayer.stats.atk,
            defenderDef: enemy.stats.def,
            powerMultiplier: skill.powerMultiplier,
            isTargetDefending: enemy.isDefending,
            rng,
          });
          hitSummary.push(`${enemy.name} (${damage})`);
          return applyDamageToUnit(enemy, damage);
        });

        nextLog.push({
          turn: state.turnNumber,
          actorName: nextPlayer.name,
          message: `${nextPlayer.name} melepaskan ${skill.name}! Mengenai ${hitSummary.join(', ')}!`,
          kind: skill.isChaosSkill ? 'chaos' : 'damage',
        });
      } else {
        const target = resolveSingleTarget(action.targetId);
        if (target) {
          const damage = calculateDamage({
            attackerAtk: nextPlayer.stats.atk,
            defenderDef: target.stats.def,
            powerMultiplier: skill.powerMultiplier,
            isTargetDefending: target.isDefending,
            rng,
          });
          const damagedTarget = applyDamageToUnit(target, damage);
          nextEnemies = nextEnemies.map((e) =>
            e.id === damagedTarget.id ? damagedTarget : e,
          );

          nextLog.push({
            turn: state.turnNumber,
            actorName: nextPlayer.name,
            message: `${nextPlayer.name} menggunakan ${skill.name} ke ${target.name} sebesar ${damage} damage!`,
            kind: skill.isChaosSkill ? 'chaos' : 'damage',
          });
        }
      }
    } else {
      // Giliran monster menggunakan skill dari MonsterActionPattern
      const pattern = action.enemyPattern;
      const moveName = pattern?.name ?? 'serangan spesial';
      const powerMultiplier = pattern?.powerMultiplier ?? 1.25;

      const damage = calculateDamage({
        attackerAtk: actor.stats.atk,
        defenderDef: nextPlayer.stats.def,
        powerMultiplier,
        isTargetDefending: nextPlayer.isDefending,
        rng,
      });
      nextPlayer = applyDamageToUnit(nextPlayer, damage);

      nextLog.push({
        turn: state.turnNumber,
        actorName: actor.name,
        message: `${actor.name} melancarkan ${moveName} ke ${nextPlayer.name} sebesar ${damage} damage!`,
        kind: 'damage',
      });
    }
  }

  // --- CHECK_END ---
  const allEnemiesDefeated = nextEnemies.every((e) => !e.alive);
  if (allEnemiesDefeated) {
    const rewards = calculateBattleRewards(nextEnemies, rng);
    const lootSummary =
      rewards.droppedItems.length > 0
        ? ` Loot: ${rewards.droppedItems
            .map((d) => `${getItemDefinition(d.itemId).name} x${d.quantity}`)
            .join(', ')}.`
        : '';

    nextLog.push({
      turn: state.turnNumber,
      actorName: 'Sistem',
      message: `Menang! Memperoleh ${rewards.exp} EXP dan ${rewards.gold} Gold.${lootSummary}`,
      kind: 'system',
    });

    return {
      ...state,
      phase: 'VICTORY',
      player: nextPlayer,
      enemies: nextEnemies,
      inventory: nextInventory,
      activeUnitId: null,
      log: nextLog,
      rewards,
    };
  }

  if (!nextPlayer.alive) {
    nextLog.push({
      turn: state.turnNumber,
      actorName: 'Sistem',
      message: `${nextPlayer.name} tumbang dalam pertarungan...`,
      kind: 'system',
    });

    return {
      ...state,
      phase: 'DEFEAT',
      player: nextPlayer,
      enemies: nextEnemies,
      inventory: nextInventory,
      activeUnitId: null,
      log: nextLog,
    };
  }

  // Pertarungan berlanjut -> TURN_START unit berikutnya
  return advanceToNextTurn({
    ...state,
    phase: 'CHECK_END',
    player: nextPlayer,
    enemies: nextEnemies,
    inventory: nextInventory,
    log: nextLog,
  });
}

/**
 * Helper untuk menjalankan 1 giliran monster aktif secara otomatis menggunakan enemyAI.
 */
export function executeEnemyTurn(
  state: BattleState,
  rng: () => number = Math.random,
): BattleState {
  if (state.phase !== 'AWAITING_ACTION' || !state.activeUnitId) {
    return state;
  }

  const enemy = state.enemies.find(
    (e) => e.id === state.activeUnitId && e.alive,
  );
  if (!enemy) {
    throw new Error(
      `Unit aktif '${state.activeUnitId}' bukan monster yang masih hidup.`,
    );
  }

  const monsterDef = getMonsterDefinition(enemy.definitionId);
  const aiAction = chooseEnemyAction(enemy, state.player, monsterDef, rng);
  return executeAction(state, aiAction, rng);
}
