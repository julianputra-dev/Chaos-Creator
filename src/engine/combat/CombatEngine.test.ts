import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../../data/monsters';
import { SKILLS, STARTER_SKILL_IDS } from '../../data/skills';
import type { PlayerBattleInput } from '../../types/combat';
import {
  canUseSkill,
  createBattle,
  executeAction,
  executeEnemyTurn,
} from './CombatEngine';
import { calculateDamage, CHAOS_GAIN_ON_ATTACK } from './damageFormula';

function makePlayer(
  overrides: Partial<PlayerBattleInput['stats']> = {},
  chaosGauge = 0,
): PlayerBattleInput {
  return {
    name: 'Kael',
    chaosGauge,
    maxChaosGauge: 100,
    stats: {
      hp: 80,
      maxHp: 80,
      mp: 30,
      maxMp: 30,
      atk: 18,
      def: 8,
      spd: 11,
      ...overrides,
    },
  };
}

// RNG deterministik di tengah (0.5 -> variance tepat 1.0)
const fixedMidRng = () => 0.5;

describe('Fase 3A: CombatEngine (Classic Turn-Based Santai)', () => {
  it('has 3 starter monsters and 4 starter skills (3 MP + 1 Chaos Skill)', () => {
    expect(Object.keys(MONSTERS)).toEqual([
      'slime',
      'goblin_scout',
      'corrupted_wolf',
    ]);
    expect(STARTER_SKILL_IDS).toHaveLength(4);

    const mpSkills = STARTER_SKILL_IDS.map((id) => SKILLS[id]).filter(
      (s) => s && !s.isChaosSkill && s.mpCost > 0,
    );
    const chaosSkills = STARTER_SKILL_IDS.map((id) => SKILLS[id]).filter(
      (s) => s && s.isChaosSkill && s.chaosCost > 0,
    );

    expect(mpSkills).toHaveLength(3);
    expect(chaosSkills).toHaveLength(1);
  });

  it('orders turns strictly by SPD descending (player wins ties)', () => {
    // Player SPD 11 vs Corrupted Wolf (SPD 15), Goblin Scout (SPD 12), Slime (SPD 7)
    const battle = createBattle(makePlayer({ spd: 11 }), [
      'slime',
      'corrupted_wolf',
      'goblin_scout',
    ]);

    expect(battle.phase).toBe('AWAITING_ACTION');
    expect(battle.turnOrder).toEqual([
      'enemy_1_corrupted_wolf', // SPD 15
      'enemy_2_goblin_scout', // SPD 12
      'player', // SPD 11
      'enemy_0_slime', // SPD 7
    ]);
    expect(battle.activeUnitId).toBe('enemy_1_corrupted_wolf');

    // Uji seri SPD: Player SPD 7 vs Slime SPD 7 -> Player jalan dulu
    const tieBattle = createBattle(makePlayer({ spd: 7 }), ['slime']);
    expect(tieBattle.turnOrder[0]).toBe('player');
  });

  it('calculates damage accurately and halves incoming damage while DEFENDING', () => {
    const normalDamage = calculateDamage({
      attackerAtk: 20,
      defenderDef: 8,
      powerMultiplier: 1.0,
      isTargetDefending: false,
      rng: fixedMidRng,
    });
    const defendedDamage = calculateDamage({
      attackerAtk: 20,
      defenderDef: 8,
      powerMultiplier: 1.0,
      isTargetDefending: true,
      rng: fixedMidRng,
    });

    // 20 * 1.0 - 8 * 0.5 = 16; saat defend -> floor(16 * 0.5) = 8
    expect(normalDamage).toBe(16);
    expect(defendedDamage).toBe(8);

    // Uji dalam pertarungan penuh: Player DEFEND lalu Slime menyerang
    let battle = createBattle(makePlayer({ spd: 12, hp: 80, mp: 20 }), [
      'slime',
    ]);
    const hpBefore = battle.player.stats.hp;

    battle = executeAction(
      battle,
      { actorId: 'player', type: 'DEFEND' },
      fixedMidRng,
    );
    expect(battle.player.isDefending).toBe(true);
    expect(battle.player.stats.mp).toBe(24); // +4 MP recovery
    expect(battle.player.chaosGauge).toBe(10); // +10 Chaos Gauge

    // Giliran Slime menyerang player yang sedang DEFEND
    battle = executeEnemyTurn(battle, () => 0.1); // memilih Tackle (weight 70)
    const expectedSlimeDefendedDmg = calculateDamage({
      attackerAtk: MONSTERS.slime!.stats.atk,
      defenderDef: 8,
      powerMultiplier: 1.0,
      isTargetDefending: true,
      rng: () => 0.1,
    });
    expect(battle.player.stats.hp).toBe(hpBefore - expectedSlimeDefendedDmg);
    // Saat kembali ke giliran player (TURN_START), isDefending otomatis reset ke false
    expect(battle.activeUnitId).toBe('player');
    expect(battle.player.isDefending).toBe(false);
  });

  it('consumes MP for skills, heals with Recovery Light, and blocks skills when MP is insufficient', () => {
    let battle = createBattle(
      makePlayer({ hp: 50, maxHp: 80, mp: 10, spd: 15 }),
      ['slime'],
    );

    // Pakai Recovery Light (MP cost 7, heal 35 -> 50 + 35 = 80 cap)
    battle = executeAction(
      battle,
      { actorId: 'player', type: 'SKILL', skillId: 'recovery_light' },
      fixedMidRng,
    );
    expect(battle.player.stats.mp).toBe(3);
    expect(battle.player.stats.hp).toBe(80);

    // Lewati giliran Slime
    battle = executeEnemyTurn(battle, () => 0.1);
    expect(battle.activeUnitId).toBe('player');

    // Sekarang MP = 3, tidak cukup untuk Power Slash (MP cost 6)
    expect(canUseSkill(battle.player, SKILLS.power_slash!)).toBe(false);
    expect(() =>
      executeAction(
        battle,
        {
          actorId: 'player',
          type: 'SKILL',
          skillId: 'power_slash',
          targetId: battle.enemies[0]!.id,
        },
        fixedMidRng,
      ),
    ).toThrow(/Sumber daya tidak cukup/i);
  });

  it('charges Chaos Gauge and unleashes Chaos Nova on all enemies at 100 Chaos', () => {
    // Mulai dengan Chaos Gauge 80 -> 1 serangan biasa (+20) membuatnya penuh 100
    let battle = createBattle(makePlayer({ atk: 16, spd: 15 }, 80), [
      'slime',
      'slime',
    ]);

    expect(canUseSkill(battle.player, SKILLS.chaos_nova!)).toBe(false);

    // Serang Slime A -> Chaos Gauge naik 80 + 20 = 100
    battle = executeAction(
      battle,
      {
        actorId: 'player',
        type: 'ATTACK',
        targetId: battle.enemies[0]!.id,
      },
      fixedMidRng,
    );
    expect(battle.player.chaosGauge).toBe(80 + CHAOS_GAIN_ON_ATTACK);

    // Selesaikan giliran kedua Slime
    battle = executeEnemyTurn(battle, () => 0.1);
    battle = executeEnemyTurn(battle, () => 0.1);
    expect(battle.activeUnitId).toBe('player');
    expect(canUseSkill(battle.player, SKILLS.chaos_nova!)).toBe(true);

    const enemy0HpBefore = battle.enemies[0]!.stats.hp;
    const enemy1HpBefore = battle.enemies[1]!.stats.hp;

    // Lepaskan Chaos Nova (AoE semua musuh, chaosCost 100, mpCost 0)
    battle = executeAction(
      battle,
      { actorId: 'player', type: 'SKILL', skillId: 'chaos_nova' },
      fixedMidRng,
    );

    expect(battle.player.chaosGauge).toBe(0);
    expect(battle.enemies[0]!.stats.hp).toBeLessThan(enemy0HpBefore);
    expect(battle.enemies[1]!.stats.hp).toBeLessThan(enemy1HpBefore);
  });

  it('transitions to VICTORY with EXP & Gold rewards when all enemies fall', () => {
    // Protagonis kuat agar sekali serang mengalahkan 1 Slime
    let battle = createBattle(makePlayer({ atk: 60, spd: 15 }), ['slime']);

    battle = executeAction(
      battle,
      {
        actorId: 'player',
        type: 'ATTACK',
        targetId: battle.enemies[0]!.id,
      },
      fixedMidRng,
    );

    expect(battle.phase).toBe('VICTORY');
    expect(battle.activeUnitId).toBeNull();
    expect(battle.enemies[0]!.alive).toBe(false);
    expect(battle.rewards).toEqual({
      exp: MONSTERS.slime!.expReward,
      gold: MONSTERS.slime!.goldReward,
      defeatedMonsterIds: ['slime'],
    });
  });

  it('transitions to DEFEAT when protagonist HP drops to 0', () => {
    // Protagonis HP 1 melawan Corrupted Wolf yang lebih cepat (SPD 15 > SPD 5)
    let battle = createBattle(makePlayer({ hp: 1, maxHp: 80, def: 0, spd: 5 }), [
      'corrupted_wolf',
    ]);

    expect(battle.activeUnitId).toBe('enemy_0_corrupted_wolf');
    battle = executeEnemyTurn(battle, () => 0.1); // Shadow Bite

    expect(battle.phase).toBe('DEFEAT');
    expect(battle.player.alive).toBe(false);
    expect(battle.player.stats.hp).toBe(0);
    expect(battle.activeUnitId).toBeNull();
  });

  it('handles FLEE success (FLED) and FLEE failure (continues to enemy turn)', () => {
    const startBattle = createBattle(makePlayer({ spd: 15 }), ['slime']);

    // rng() = 0.05 < fleeChance -> kabur berhasil
    const fledBattle = executeAction(
      startBattle,
      { actorId: 'player', type: 'FLEE' },
      () => 0.05,
    );
    expect(fledBattle.phase).toBe('FLED');
    expect(fledBattle.activeUnitId).toBeNull();

    // rng() = 0.99 >= fleeChance -> gagal kabur, lanjut giliran Slime
    const failedFlee = executeAction(
      startBattle,
      { actorId: 'player', type: 'FLEE' },
      () => 0.99,
    );
    expect(failedFlee.phase).toBe('AWAITING_ACTION');
    expect(failedFlee.activeUnitId).toBe('enemy_0_slime');
  });

  it('targets a random living enemy for ATTACK and single-target SKILL when multiple enemies exist', () => {
    const startBattle = createBattle(makePlayer({ atk: 14, spd: 20 }), [
      'slime',
      'goblin_scout',
    ]);

    // ATTACK dengan rng rendah (0.0) -> mengenai musuh indeks 0 (Slime), musuh 1 utuh
    const attackFirst = executeAction(
      startBattle,
      { actorId: 'player', type: 'ATTACK' },
      () => 0.0,
    );
    expect(attackFirst.enemies[0]!.stats.hp).toBeLessThan(
      startBattle.enemies[0]!.stats.hp,
    );
    expect(attackFirst.enemies[1]!.stats.hp).toBe(
      startBattle.enemies[1]!.stats.hp,
    );

    // SKILL tunggal (power_slash) dengan rng tinggi (0.95) -> mengenai musuh indeks 1 (Goblin Scout)
    const skillSecond = executeAction(
      startBattle,
      { actorId: 'player', type: 'SKILL', skillId: 'power_slash' },
      () => 0.95,
    );
    expect(skillSecond.enemies[0]!.stats.hp).toBe(
      startBattle.enemies[0]!.stats.hp,
    );
    expect(skillSecond.enemies[1]!.stats.hp).toBeLessThan(
      startBattle.enemies[1]!.stats.hp,
    );
  });
});
