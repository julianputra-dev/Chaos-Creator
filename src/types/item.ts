export type ItemCategory = 'consumable' | 'weapon' | 'armor' | 'accessory';

export type EquipmentSlot = 'weapon' | 'armor' | 'accessory';

export interface StatBonuses {
  maxHp?: number;
  maxMp?: number;
  atk?: number;
  def?: number;
  spd?: number;
}

export interface ConsumableEffect {
  restoreHp?: number;
  restoreMp?: number;
}

export interface ItemDefinition {
  id: string;
  name: string;
  description: string;
  category: ItemCategory;
  buyPrice: number;
  sellPrice: number;
  slot?: EquipmentSlot;
  statBonuses?: StatBonuses;
  effect?: ConsumableEffect;
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
}

export interface EquippedItems {
  weaponId: string | null;
  armorId: string | null;
  accessoryId: string | null;
}

export interface LootDropEntry {
  itemId: string;
  /** Peluang drop dalam rentang (0, 1], mis. 0.35 = 35% */
  chance: number;
  quantity?: number;
}
