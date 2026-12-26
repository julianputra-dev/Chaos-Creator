import type { CombatStats } from '../../types/combat';

export const LEVEL_UP_STAT_GAINS = {
  maxHp: 14,
  maxMp: 6,
  atk: 3,
  def: 2,
  spd: 1,
} as const;

export const LEVEL_SKILL_UNLOCKS: Readonly<Record<number, readonly string[]>> =
  {
    2: ['crimson_cleave'],
    3: ['arcane_surge'],
  };

export interface LevelUpInput {
  level: number;
  exp: number;
  baseStats: CombatStats;
  unlockedSkillIds: readonly string[];
  gainedExp: number;
}

export interface LevelUpResult {
  level: number;
  exp: number;
  levelsGained: number;
  baseStats: CombatStats;
  unlockedSkillIds: string[];
  newlyUnlockedSkillIds: string[];
}

/**
 * Kurva EXP yang dibutuhkan untuk naik dari `level` ke `level + 1`.
 * Level 1 -> 2: 40 EXP
 * Level 2 -> 3: 113 EXP
 * Level 3 -> 4: 207 EXP
 */
export function getExpRequiredForNextLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return Math.floor(40 * Math.pow(safeLevel, 1.5));
}

/**
 * Menambahkan EXP ke protagonis, memproses kenaikan level (termasuk multi-level),
 * menaikkan base stat secara otomatis, memulihkan HP/MP penuh saat naik level,
 * dan membuka skill baru sesuai tabel `LEVEL_SKILL_UNLOCKS`.
 */
export function applyExperience(input: LevelUpInput): LevelUpResult {
  let level = input.level;
  let exp = input.exp + Math.max(0, Math.floor(input.gainedExp));
  let levelsGained = 0;

  let nextStats: CombatStats = { ...input.baseStats };
  const unlockedSet = new Set<string>(input.unlockedSkillIds);
  const newlyUnlockedSkillIds: string[] = [];

  while (exp >= getExpRequiredForNextLevel(level)) {
    exp -= getExpRequiredForNextLevel(level);
    level += 1;
    levelsGained += 1;

    nextStats = {
      maxHp: nextStats.maxHp + LEVEL_UP_STAT_GAINS.maxHp,
      hp: nextStats.maxHp + LEVEL_UP_STAT_GAINS.maxHp,
      maxMp: nextStats.maxMp + LEVEL_UP_STAT_GAINS.maxMp,
      mp: nextStats.maxMp + LEVEL_UP_STAT_GAINS.maxMp,
      atk: nextStats.atk + LEVEL_UP_STAT_GAINS.atk,
      def: nextStats.def + LEVEL_UP_STAT_GAINS.def,
      spd: nextStats.spd + LEVEL_UP_STAT_GAINS.spd,
    };

    const unlocks = LEVEL_SKILL_UNLOCKS[level];
    if (unlocks) {
      for (const skillId of unlocks) {
        if (!unlockedSet.has(skillId)) {
          unlockedSet.add(skillId);
          newlyUnlockedSkillIds.push(skillId);
        }
      }
    }
  }

  return {
    level,
    exp,
    levelsGained,
    baseStats: nextStats,
    unlockedSkillIds: Array.from(unlockedSet),
    newlyUnlockedSkillIds,
  };
}
