import { describe, expect, it } from 'vitest';
import { ITEM_LIST, ITEMS } from '../../data/items';
import { MONSTERS } from '../../data/monsters';
import { STARTER_SKILL_IDS } from '../../data/skills';
import type { CombatStats } from '../../types/combat';
import { createBattle, executeAction, executeEnemyTurn } from '../combat/CombatEngine';
import {
  calculateEffectiveStats,
  createEmptyEquipment,
  equipItem,
  unequipSlot,
} from './equipmentStats';
import {
  addItemToInventory,
  getItemQuantity,
  removeItemFromInventory,
} from './inventory';
import {
  applyExperience,
  getExpRequiredForNextLevel,
  LEVEL_UP_STAT_GAINS,
} from './levelUp';

const BASE_STATS: CombatStats = {
  hp: 80,
  maxHp: 80,
  mp: 30,
  maxMp: 30,
  atk: 18,
  def: 8,
  spd: 11,
};

describe('Fase 4A: Progression, Equipment, Inventory & Battle ITEM', () => {
  it('provides required starter items and monster loot tables', () => {
    const consumables = ITEM_LIST.filter((i) => i.category === 'consumable');
    const weapons = ITEM_LIST.filter((i) => i.category === 'weapon');
    const armors = ITEM_LIST.filter((i) => i.category === 'armor');
    const accessories = ITEM_LIST.filter((i) => i.category === 'accessory');

    expect(consumables.map((i) => i.id)).toEqual(
      expect.arrayContaining(['health_potion', 'mana_potion']),
    );
    expect(weapons.length).toBeGreaterThanOrEqual(2);
    expect(armors.length).toBeGreaterThanOrEqual(2);
    expect(accessories.length).toBeGreaterThanOrEqual(1);

    for (const monster of Object.values(MONSTERS)) {
      expect(monster.expReward).toBeGreaterThan(0);
      expect(monster.goldReward).toBeGreaterThan(0);
      expect(monster.lootTable.length).toBeGreaterThan(0);
    }
  });

  it('handles EXP curve, single & multi-level-up stat gains, and skill unlocks', () => {
    const expLv1To2 = getExpRequiredForNextLevel(1); // 40
    const expLv2To3 = getExpRequiredForNextLevel(2); // 113
    expect(expLv1To2).toBe(40);
    expect(expLv2To3).toBeGreaterThan(expLv1To2);

    // Naik 1 level (40 EXP -> Lv 2, sisa 5 EXP, unlock crimson_cleave)
    const lv2 = applyExperience({
      level: 1,
      exp: 0,
      baseStats: { ...BASE_STATS, hp: 25, mp: 5 },
      unlockedSkillIds: STARTER_SKILL_IDS,
      gainedExp: expLv1To2 + 5,
    });

    expect(lv2.level).toBe(2);
    expect(lv2.exp).toBe(5);
    expect(lv2.levelsGained).toBe(1);
    expect(lv2.baseStats.maxHp).toBe(
      BASE_STATS.maxHp + LEVEL_UP_STAT_GAINS.maxHp,
    );
    expect(lv2.baseStats.hp).toBe(lv2.baseStats.maxHp); // HP pulih penuh saat level up
    expect(lv2.baseStats.atk).toBe(BASE_STATS.atk + LEVEL_UP_STAT_GAINS.atk);
    expect(lv2.newlyUnlockedSkillIds).toEqual(['crimson_cleave']);
    expect(lv2.unlockedSkillIds).toContain('crimson_cleave');

    // Naik multi-level langsung ke Lv 3 -> juga membuka arcane_surge
    const lv3 = applyExperience({
      level: 1,
      exp: 0,
      baseStats: BASE_STATS,
      unlockedSkillIds: STARTER_SKILL_IDS,
      gainedExp: expLv1To2 + expLv2To3 + 10,
    });

    expect(lv3.level).toBe(3);
    expect(lv3.levelsGained).toBe(2);
    expect(lv3.newlyUnlockedSkillIds).toEqual([
      'crimson_cleave',
      'arcane_surge',
    ]);
  });

  it('calculates effective stats (base + equipment) and manages equip/unequip with inventory', () => {
    let inventory = addItemToInventory([], 'wooden_sword', 1);
    inventory = addItemToInventory(inventory, 'iron_blade', 1);
    inventory = addItemToInventory(inventory, 'leather_vest', 1);
    inventory = addItemToInventory(inventory, 'chaos_charm', 1);

    let equipped = createEmptyEquipment();

    // Pasang wooden_sword -> lalu tukar dengan iron_blade (wooden_sword kembali ke inventory)
    ({ equipped, inventory } = equipItem(inventory, equipped, 'wooden_sword'));
    expect(equipped.weaponId).toBe('wooden_sword');
    expect(getItemQuantity(inventory, 'wooden_sword')).toBe(0);

    ({ equipped, inventory } = equipItem(inventory, equipped, 'iron_blade'));
    expect(equipped.weaponId).toBe('iron_blade');
    expect(getItemQuantity(inventory, 'wooden_sword')).toBe(1);

    ({ equipped, inventory } = equipItem(inventory, equipped, 'leather_vest'));
    ({ equipped, inventory } = equipItem(inventory, equipped, 'chaos_charm'));

    const effective = calculateEffectiveStats(BASE_STATS, equipped);
    expect(effective.atk).toBe(
      BASE_STATS.atk +
        (ITEMS.iron_blade!.statBonuses?.atk ?? 0) +
        (ITEMS.chaos_charm!.statBonuses?.atk ?? 0),
    );
    expect(effective.def).toBe(
      BASE_STATS.def + (ITEMS.leather_vest!.statBonuses?.def ?? 0),
    );
    expect(effective.maxHp).toBe(
      BASE_STATS.maxHp + (ITEMS.leather_vest!.statBonuses?.maxHp ?? 0),
    );
    expect(effective.maxMp).toBe(
      BASE_STATS.maxMp + (ITEMS.chaos_charm!.statBonuses?.maxMp ?? 0),
    );

    // Lepas senjata -> kembali ke inventory
    ({ equipped, inventory } = unequipSlot(inventory, equipped, 'weapon'));
    expect(equipped.weaponId).toBeNull();
    expect(getItemQuantity(inventory, 'iron_blade')).toBe(1);

    // Uji removeItemFromInventory
    inventory = removeItemFromInventory(inventory, 'iron_blade', 1);
    expect(getItemQuantity(inventory, 'iron_blade')).toBe(0);
  });

  it('applies equipped weapon stats directly to damage in CombatEngine', () => {
    const fixedRng = () => 0.5;

    const bareBattle = createBattle(
      { name: 'Kael', stats: { ...BASE_STATS, spd: 20 } },
      ['slime'],
    );
    const bareAfter = executeAction(
      bareBattle,
      { actorId: 'player', type: 'ATTACK' },
      fixedRng,
    );
    const bareDamage =
      bareBattle.enemies[0]!.stats.hp - bareAfter.enemies[0]!.stats.hp;

    const armedBattle = createBattle(
      {
        name: 'Kael',
        stats: { ...BASE_STATS, spd: 20 },
        equipped: {
          weaponId: 'iron_blade',
          armorId: null,
          accessoryId: null,
        },
      },
      ['slime'],
    );
    const armedAfter = executeAction(
      armedBattle,
      { actorId: 'player', type: 'ATTACK' },
      fixedRng,
    );
    const armedDamage =
      armedBattle.enemies[0]!.stats.hp - armedAfter.enemies[0]!.stats.hp;

    expect(armedBattle.player.stats.atk).toBe(BASE_STATS.atk + 7);
    expect(armedDamage).toBeGreaterThan(bareDamage);
  });

  it('uses Health Potion & Mana Potion via ITEM action in CombatEngine and rolls loot drops on VICTORY', () => {
    let battle = createBattle(
      {
        name: 'Kael',
        stats: { ...BASE_STATS, hp: 30, mp: 8, spd: 20 },
        inventory: [
          { itemId: 'health_potion', quantity: 1 },
          { itemId: 'mana_potion', quantity: 1 },
        ],
      },
      ['slime'],
    );

    // Pakai Health Potion (+45 HP -> 30 + 45 = 75)
    battle = executeAction(
      battle,
      { actorId: 'player', type: 'ITEM', itemId: 'health_potion' },
      () => 0.5,
    );
    expect(battle.player.stats.hp).toBe(75);
    expect(getItemQuantity(battle.inventory, 'health_potion')).toBe(0);

    // Giliran musuh
    battle = executeEnemyTurn(battle, () => 0.1);
    expect(battle.activeUnitId).toBe('player');

    // Pakai Mana Potion (+20 MP -> 8 + 20 = 28)
    battle = executeAction(
      battle,
      { actorId: 'player', type: 'ITEM', itemId: 'mana_potion' },
      () => 0.5,
    );
    expect(battle.player.stats.mp).toBe(28);
    expect(getItemQuantity(battle.inventory, 'mana_potion')).toBe(0);

    // Lewati giliran musuh lalu coba pakai Health Potion yang sudah habis -> harus error
    battle = executeEnemyTurn(battle, () => 0.1);
    expect(() =>
      executeAction(
        battle,
        { actorId: 'player', type: 'ITEM', itemId: 'health_potion' },
        () => 0.5,
      ),
    ).toThrow(/tidak mencukupi/i);

    // Uji roll loot drop pada VICTORY (rng = 0.05 < 0.35 -> Slime menjatuhkan Health Potion)
    const quickWin = createBattle(
      { name: 'Kael', stats: { ...BASE_STATS, atk: 80, spd: 20 } },
      ['slime'],
    );
    const won = executeAction(
      quickWin,
      { actorId: 'player', type: 'ATTACK' },
      () => 0.05,
    );
    expect(won.phase).toBe('VICTORY');
    expect(won.rewards?.droppedItems).toEqual([
      { itemId: 'health_potion', quantity: 1 },
    ]);
  });
});
