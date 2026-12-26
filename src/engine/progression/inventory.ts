import { getItemDefinition } from '../../data/items';
import type { CombatStats } from '../../types/combat';
import type { InventoryEntry } from '../../types/item';

export interface ConsumableUseResult {
  stats: CombatStats;
  inventory: InventoryEntry[];
  hpRestored: number;
  mpRestored: number;
}

export function getItemQuantity(
  inventory: readonly InventoryEntry[],
  itemId: string,
): number {
  return inventory.find((entry) => entry.itemId === itemId)?.quantity ?? 0;
}

export function hasItem(
  inventory: readonly InventoryEntry[],
  itemId: string,
  quantity = 1,
): boolean {
  return getItemQuantity(inventory, itemId) >= quantity;
}

export function addItemToInventory(
  inventory: readonly InventoryEntry[],
  itemId: string,
  quantity = 1,
): InventoryEntry[] {
  if (quantity <= 0) {
    return inventory.map((entry) => ({ ...entry }));
  }

  // Validasi item terdaftar di src/data/items.ts
  getItemDefinition(itemId);

  let found = false;
  const next = inventory.map((entry) => {
    if (entry.itemId === itemId) {
      found = true;
      return { ...entry, quantity: entry.quantity + quantity };
    }
    return { ...entry };
  });

  if (!found) {
    next.push({ itemId, quantity });
  }

  return next;
}

export function removeItemFromInventory(
  inventory: readonly InventoryEntry[],
  itemId: string,
  quantity = 1,
): InventoryEntry[] {
  if (quantity <= 0) {
    return inventory.map((entry) => ({ ...entry }));
  }

  if (!hasItem(inventory, itemId, quantity)) {
    throw new Error(
      `Jumlah item '${itemId}' di inventory tidak mencukupi (butuh ${quantity}).`,
    );
  }

  const next: InventoryEntry[] = [];
  for (const entry of inventory) {
    if (entry.itemId === itemId) {
      const remaining = entry.quantity - quantity;
      if (remaining > 0) {
        next.push({ itemId: entry.itemId, quantity: remaining });
      }
    } else {
      next.push({ ...entry });
    }
  }

  return next;
}

/**
 * Pure helper untuk memakai item consumable (Health Potion / Mana Potion)
 * baik saat eksplorasi maupun di dalam battle.
 */
export function useConsumableOnStats(
  stats: CombatStats,
  inventory: readonly InventoryEntry[],
  itemId: string,
): ConsumableUseResult {
  const item = getItemDefinition(itemId);
  if (item.category !== 'consumable' || !item.effect) {
    throw new Error(`Item '${item.name}' bukan item consumable.`);
  }

  const nextInventory = removeItemFromInventory(inventory, itemId, 1);

  const hpGain = item.effect.restoreHp ?? 0;
  const mpGain = item.effect.restoreMp ?? 0;

  const nextHp = Math.min(stats.maxHp, stats.hp + hpGain);
  const nextMp = Math.min(stats.maxMp, stats.mp + mpGain);

  return {
    stats: {
      ...stats,
      hp: nextHp,
      mp: nextMp,
    },
    inventory: nextInventory,
    hpRestored: nextHp - stats.hp,
    mpRestored: nextMp - stats.mp,
  };
}
