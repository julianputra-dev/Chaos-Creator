import type { ItemDefinition } from '../types/item';

export const ITEMS: Readonly<Record<string, ItemDefinition>> = {
  // --- Consumables ---
  health_potion: {
    id: 'health_potion',
    name: 'Health Potion',
    description: 'Ramuan merah hangat yang memulihkan 45 HP.',
    category: 'consumable',
    buyPrice: 20,
    sellPrice: 10,
    effect: { restoreHp: 45 },
  },
  mana_potion: {
    id: 'mana_potion',
    name: 'Mana Potion',
    description: 'Ramuan biru jernih yang memulihkan 20 MP.',
    category: 'consumable',
    buyPrice: 25,
    sellPrice: 12,
    effect: { restoreMp: 20 },
  },

  // --- Weapons (3) ---
  wooden_sword: {
    id: 'wooden_sword',
    name: 'Pedang Kayu Latihan',
    description: 'Pedang latihan ringan untuk petualang pemula (+3 ATK).',
    category: 'weapon',
    slot: 'weapon',
    buyPrice: 30,
    sellPrice: 15,
    statBonuses: { atk: 3 },
  },
  iron_blade: {
    id: 'iron_blade',
    name: 'Pedang Besi Petualang',
    description: 'Pedang besi tempaan pandai besi Desa Awal (+7 ATK, +1 SPD).',
    category: 'weapon',
    slot: 'weapon',
    buyPrice: 85,
    sellPrice: 42,
    statBonuses: { atk: 7, spd: 1 },
  },
  chaos_edge: {
    id: 'chaos_edge',
    name: 'Chaos Edge',
    description:
      'Bilah beresonansi energi Chaos (+12 ATK, +10 MaxMP, +2 SPD).',
    category: 'weapon',
    slot: 'weapon',
    buyPrice: 180,
    sellPrice: 90,
    statBonuses: { atk: 12, maxMp: 10, spd: 2 },
  },

  // --- Armors (2) ---
  cloth_tunic: {
    id: 'cloth_tunic',
    name: 'Tunik Kain Pengembara',
    description: 'Pakaian sederhana yang nyaman (+3 DEF, +10 MaxHP).',
    category: 'armor',
    slot: 'armor',
    buyPrice: 35,
    sellPrice: 17,
    statBonuses: { def: 3, maxHp: 10 },
  },
  leather_vest: {
    id: 'leather_vest',
    name: 'Rompi Kulit Hutan',
    description:
      'Pelindung kulit tangguh untuk menjelajah hutan (+7 DEF, +20 MaxHP, +1 SPD).',
    category: 'armor',
    slot: 'armor',
    buyPrice: 95,
    sellPrice: 47,
    statBonuses: { def: 7, maxHp: 20, spd: 1 },
  },

  // --- Accessory (1) ---
  chaos_charm: {
    id: 'chaos_charm',
    name: 'Jimat Resonansi Chaos',
    description:
      'Aksesoris kristal ungu yang mempertajam naluri (+2 ATK, +2 SPD, +10 MaxMP).',
    category: 'accessory',
    slot: 'accessory',
    buyPrice: 110,
    sellPrice: 55,
    statBonuses: { atk: 2, spd: 2, maxMp: 10 },
  },
};

export const ITEM_LIST: readonly ItemDefinition[] = Object.values(ITEMS);

export function getItemDefinition(itemId: string): ItemDefinition {
  const item = ITEMS[itemId];
  if (!item) {
    throw new Error(`Item dengan id '${itemId}' tidak ditemukan.`);
  }
  return item;
}
