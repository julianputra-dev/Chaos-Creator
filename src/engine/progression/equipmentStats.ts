import { getItemDefinition } from '../../data/items';
import type { CombatStats } from '../../types/combat';
import type {
  EquipmentSlot,
  EquippedItems,
  InventoryEntry,
} from '../../types/item';
import { addItemToInventory, removeItemFromInventory } from './inventory';

export interface EquipResult {
  equipped: EquippedItems;
  inventory: InventoryEntry[];
}

export function createEmptyEquipment(): EquippedItems {
  return {
    weaponId: null,
    armorId: null,
    accessoryId: null,
  };
}

function getSlotKey(slot: EquipmentSlot): keyof EquippedItems {
  switch (slot) {
    case 'weapon':
      return 'weaponId';
    case 'armor':
      return 'armorId';
    case 'accessory':
      return 'accessoryId';
  }
}

/**
 * Menghitung stat efektif protagonis = baseStats + total bonus equipment terpasang.
 * Nilai HP & MP saat ini dipertahankan dan di-clamp agar tidak melebihi max efektif.
 */
export function calculateEffectiveStats(
  baseStats: CombatStats,
  equipped: EquippedItems,
): CombatStats {
  const equippedIds = [
    equipped.weaponId,
    equipped.armorId,
    equipped.accessoryId,
  ].filter((id): id is string => id !== null);

  let bonusMaxHp = 0;
  let bonusMaxMp = 0;
  let bonusAtk = 0;
  let bonusDef = 0;
  let bonusSpd = 0;

  for (const itemId of equippedIds) {
    const item = getItemDefinition(itemId);
    const bonuses = item.statBonuses;
    if (!bonuses) continue;
    bonusMaxHp += bonuses.maxHp ?? 0;
    bonusMaxMp += bonuses.maxMp ?? 0;
    bonusAtk += bonuses.atk ?? 0;
    bonusDef += bonuses.def ?? 0;
    bonusSpd += bonuses.spd ?? 0;
  }

  const effectiveMaxHp = baseStats.maxHp + bonusMaxHp;
  const effectiveMaxMp = baseStats.maxMp + bonusMaxMp;

  return {
    hp: Math.min(effectiveMaxHp, baseStats.hp),
    maxHp: effectiveMaxHp,
    mp: Math.min(effectiveMaxMp, baseStats.mp),
    maxMp: effectiveMaxMp,
    atk: baseStats.atk + bonusAtk,
    def: baseStats.def + bonusDef,
    spd: baseStats.spd + bonusSpd,
  };
}

/**
 * Memasang equipment dari inventory ke slot yang sesuai.
 * Jika slot sudah terisi, equipment lama otomatis dikembalikan ke inventory.
 */
export function equipItem(
  inventory: readonly InventoryEntry[],
  equipped: EquippedItems,
  itemId: string,
): EquipResult {
  const item = getItemDefinition(itemId);
  if (!item.slot) {
    throw new Error(`Item '${item.name}' tidak dapat dipasang sebagai equipment.`);
  }

  let nextInventory = removeItemFromInventory(inventory, itemId, 1);
  const slotKey = getSlotKey(item.slot);
  const previousItemId = equipped[slotKey];

  if (previousItemId) {
    nextInventory = addItemToInventory(nextInventory, previousItemId, 1);
  }

  return {
    equipped: {
      ...equipped,
      [slotKey]: itemId,
    },
    inventory: nextInventory,
  };
}

/**
 * Melepas equipment dari slot dan mengembalikannya ke inventory.
 */
export function unequipSlot(
  inventory: readonly InventoryEntry[],
  equipped: EquippedItems,
  slot: EquipmentSlot,
): EquipResult {
  const slotKey = getSlotKey(slot);
  const currentItemId = equipped[slotKey];

  if (!currentItemId) {
    return {
      equipped: { ...equipped },
      inventory: inventory.map((entry) => ({ ...entry })),
    };
  }

  const nextInventory = addItemToInventory(inventory, currentItemId, 1);
  return {
    equipped: {
      ...equipped,
      [slotKey]: null,
    },
    inventory: nextInventory,
  };
}
