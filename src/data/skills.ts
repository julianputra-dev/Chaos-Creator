import type { SkillDefinition } from '../types/combat';

export const SKILLS: Readonly<Record<string, SkillDefinition>> = {
  power_slash: {
    id: 'power_slash',
    name: 'Power Slash',
    description:
      'Tebasan bertenaga tinggi ke satu musuh (1.5x ATK) dan mengisi Chaos Gauge.',
    mpCost: 6,
    chaosCost: 0,
    isChaosSkill: false,
    targetType: 'single_enemy',
    powerMultiplier: 1.5,
    chaosGainOnUse: 15,
  },
  aether_bolt: {
    id: 'aether_bolt',
    name: 'Aether Bolt',
    description:
      'Tembakan energi Isekai ke satu musuh (1.75x ATK) dengan akurasi tajam.',
    mpCost: 9,
    chaosCost: 0,
    isChaosSkill: false,
    targetType: 'single_enemy',
    powerMultiplier: 1.75,
    chaosGainOnUse: 15,
  },
  recovery_light: {
    id: 'recovery_light',
    name: 'Recovery Light',
    description:
      'Memulihkan 35 HP diri sendiri dengan cahaya tenang tanpa tekanan waktu.',
    mpCost: 7,
    chaosCost: 0,
    isChaosSkill: false,
    targetType: 'self',
    powerMultiplier: 0,
    healAmount: 35,
    chaosGainOnUse: 10,
  },
  chaos_nova: {
    id: 'chaos_nova',
    name: 'Chaos Nova',
    description:
      'Chaos Skill ikonik! Menguras 100 Chaos Gauge untuk meledakkan seluruh musuh (2.4x ATK).',
    mpCost: 0,
    chaosCost: 100,
    isChaosSkill: true,
    targetType: 'all_enemies',
    powerMultiplier: 2.4,
    chaosGainOnUse: 0,
  },
  crimson_cleave: {
    id: 'crimson_cleave',
    name: 'Crimson Cleave',
    description:
      'Terbuka di Level 2! Tebasan melingkar yang mengenai seluruh musuh (1.35x ATK).',
    mpCost: 10,
    chaosCost: 0,
    isChaosSkill: false,
    targetType: 'all_enemies',
    powerMultiplier: 1.35,
    chaosGainOnUse: 15,
  },
  arcane_surge: {
    id: 'arcane_surge',
    name: 'Arcane Surge',
    description:
      'Terbuka di Level 3! Ledakan energi terkonsentrasi (2.15x ATK) dan mengisi Chaos Gauge.',
    mpCost: 12,
    chaosCost: 0,
    isChaosSkill: false,
    targetType: 'single_enemy',
    powerMultiplier: 2.15,
    chaosGainOnUse: 20,
  },
};

export const STARTER_SKILL_IDS: readonly string[] = [
  'power_slash',
  'aether_bolt',
  'recovery_light',
  'chaos_nova',
];

export const SKILL_LIST: readonly SkillDefinition[] = Object.values(SKILLS);

export function getSkillDefinition(skillId: string): SkillDefinition {
  const skill = SKILLS[skillId];
  if (!skill) {
    throw new Error(`Skill dengan id '${skillId}' tidak ditemukan.`);
  }
  return skill;
}
