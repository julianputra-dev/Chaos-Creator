import type {
  BattleAction,
  Combatant,
  MonsterActionPattern,
  MonsterDefinition,
} from '../../types/combat';

/**
 * Memilih aksi AI monster secara data-driven berdasarkan pola di `src/data/monsters.ts`.
 * Tidak ada timer atau dependensi DOM — murni fungsi deterministik bila diberi `rng`.
 */
export function chooseEnemyAction(
  enemy: Combatant,
  player: Combatant,
  monsterDef: MonsterDefinition,
  rng: () => number = Math.random,
): BattleAction {
  const hpRatio = enemy.stats.maxHp > 0 ? enemy.stats.hp / enemy.stats.maxHp : 0;

  const eligiblePatterns = monsterDef.aiPattern.filter((pattern) => {
    if (pattern.minHpRatio !== undefined && hpRatio < pattern.minHpRatio) {
      return false;
    }
    if (pattern.maxHpRatio !== undefined && hpRatio > pattern.maxHpRatio) {
      return false;
    }
    return pattern.weight > 0;
  });

  const pool: readonly MonsterActionPattern[] =
    eligiblePatterns.length > 0 ? eligiblePatterns : monsterDef.aiPattern;

  const totalWeight = pool.reduce((sum, p) => sum + p.weight, 0);
  let roll = rng() * totalWeight;
  let selected: MonsterActionPattern | undefined = pool[0];

  for (const pattern of pool) {
    roll -= pattern.weight;
    if (roll <= 0) {
      selected = pattern;
      break;
    }
  }

  if (!selected) {
    return {
      actorId: enemy.id,
      type: 'ATTACK',
      targetId: player.id,
    };
  }

  if (selected.type === 'DEFEND') {
    return {
      actorId: enemy.id,
      type: 'DEFEND',
      enemyPattern: selected,
    };
  }

  return {
    actorId: enemy.id,
    type: selected.type,
    targetId: player.id,
    enemyPattern: selected,
  };
}
