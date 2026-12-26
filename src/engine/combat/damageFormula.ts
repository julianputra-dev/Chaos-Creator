export interface DamageCalculationInput {
  attackerAtk: number;
  defenderDef: number;
  powerMultiplier?: number;
  isTargetDefending?: boolean;
  /** Nilai RNG dalam rentang [0, 1) untuk variasi damage (0.9 - 1.1) */
  rng?: () => number;
}

export const CHAOS_GAIN_ON_ATTACK = 20;
export const CHAOS_GAIN_ON_DEFEND = 10;
export const CHAOS_GAIN_ON_DAMAGE_TAKEN = 15;
export const DEFEND_MP_RECOVERY = 4;

/**
 * Menghitung damage akhir pertempuran klasik.
 * - Minimum damage selalu 1.
 * - Jika target sedang DEFEND, damage dipotong 50% (dibulatkan ke bawah, min 1).
 */
export function calculateDamage(input: DamageCalculationInput): number {
  const {
    attackerAtk,
    defenderDef,
    powerMultiplier = 1.0,
    isTargetDefending = false,
    rng = Math.random,
  } = input;

  const rawPower = attackerAtk * powerMultiplier - defenderDef * 0.5;
  const variance = 0.9 + rng() * 0.2; // [0.9, 1.1)
  let finalDamage = Math.max(1, Math.round(rawPower * variance));

  if (isTargetDefending) {
    finalDamage = Math.max(1, Math.floor(finalDamage * 0.5));
  }

  return finalDamage;
}

/**
 * Menghitung peluang kabur (FLEE) berdasarkan perbandingan SPD pemain dan rata-rata SPD musuh hidup.
 */
export function calculateFleeChance(
  playerSpd: number,
  averageEnemySpd: number,
): number {
  const rawChance = 0.6 + (playerSpd - averageEnemySpd) * 0.03;
  return Math.max(0.35, Math.min(0.9, rawChance));
}

export function clampChaosGauge(value: number, maxChaosGauge = 100): number {
  return Math.max(0, Math.min(maxChaosGauge, Math.round(value)));
}
