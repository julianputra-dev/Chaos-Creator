import type { MonsterDefinition } from '../types/combat';

export const MONSTERS: Readonly<Record<string, MonsterDefinition>> = {
  slime: {
    id: 'slime',
    name: 'Slime',
    title: 'Slime Hutan Pinggiran',
    level: 1,
    stats: {
      hp: 36,
      maxHp: 36,
      mp: 10,
      maxMp: 10,
      atk: 9,
      def: 4,
      spd: 7,
    },
    expReward: 15,
    goldReward: 10,
    lootTable: [
      { itemId: 'health_potion', chance: 0.35, quantity: 1 },
    ],
    spriteId: 'slime',
    aiPattern: [
      {
        id: 'slime_tackle',
        type: 'ATTACK',
        name: 'Jellied Tackle',
        powerMultiplier: 1.0,
        weight: 70,
      },
      {
        id: 'slime_splash',
        type: 'SKILL',
        name: 'Acid Splash',
        powerMultiplier: 1.25,
        weight: 20,
      },
      {
        id: 'slime_harden',
        type: 'DEFEND',
        name: 'Gel Harden',
        powerMultiplier: 0,
        weight: 10,
        maxHpRatio: 0.6,
      },
    ],
  },
  goblin_scout: {
    id: 'goblin_scout',
    name: 'Goblin Scout',
    title: 'Pengintai Goblin',
    level: 2,
    stats: {
      hp: 48,
      maxHp: 48,
      mp: 16,
      maxMp: 16,
      atk: 13,
      def: 6,
      spd: 12,
    },
    expReward: 26,
    goldReward: 18,
    lootTable: [
      { itemId: 'health_potion', chance: 0.3, quantity: 1 },
      { itemId: 'mana_potion', chance: 0.2, quantity: 1 },
      { itemId: 'iron_blade', chance: 0.1, quantity: 1 },
    ],
    spriteId: 'goblin_scout',
    aiPattern: [
      {
        id: 'goblin_slash',
        type: 'ATTACK',
        name: 'Rusty Dagger',
        powerMultiplier: 1.0,
        weight: 55,
      },
      {
        id: 'goblin_quick_stab',
        type: 'SKILL',
        name: 'Quick Stab',
        powerMultiplier: 1.35,
        weight: 30,
      },
      {
        id: 'goblin_guard',
        type: 'DEFEND',
        name: 'Cautious Guard',
        powerMultiplier: 0,
        weight: 15,
        maxHpRatio: 0.5,
      },
    ],
  },
  corrupted_wolf: {
    id: 'corrupted_wolf',
    name: 'Corrupted Wolf',
    title: 'Serigala Terkorupsi Chaos',
    level: 3,
    stats: {
      hp: 62,
      maxHp: 62,
      mp: 20,
      maxMp: 20,
      atk: 16,
      def: 7,
      spd: 15,
    },
    expReward: 40,
    goldReward: 28,
    lootTable: [
      { itemId: 'mana_potion', chance: 0.35, quantity: 1 },
      { itemId: 'chaos_charm', chance: 0.15, quantity: 1 },
    ],
    spriteId: 'corrupted_wolf',
    aiPattern: [
      {
        id: 'wolf_bite',
        type: 'ATTACK',
        name: 'Shadow Bite',
        powerMultiplier: 1.0,
        weight: 50,
      },
      {
        id: 'wolf_dark_lunge',
        type: 'SKILL',
        name: 'Chaos Lunge',
        powerMultiplier: 1.45,
        weight: 40,
      },
      {
        id: 'wolf_brace',
        type: 'DEFEND',
        name: 'Feral Brace',
        powerMultiplier: 0,
        weight: 10,
        maxHpRatio: 0.4,
      },
    ],
  },
};

export const MONSTER_LIST: readonly MonsterDefinition[] = Object.values(MONSTERS);

export function getMonsterDefinition(monsterId: string): MonsterDefinition {
  const def = MONSTERS[monsterId];
  if (!def) {
    throw new Error(`Monster dengan id '${monsterId}' tidak ditemukan.`);
  }
  return def;
}
