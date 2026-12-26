import type { EquippedItems, InventoryEntry, LootDropEntry } from './item';

export type BattlePhase =
  | 'INIT'
  | 'TURN_START'
  | 'AWAITING_ACTION'
  | 'RESOLVE_ACTION'
  | 'CHECK_END'
  | 'VICTORY'
  | 'DEFEAT'
  | 'FLED';

export type BattleActionType = 'ATTACK' | 'SKILL' | 'ITEM' | 'DEFEND' | 'FLEE';

export type SkillTargetType = 'single_enemy' | 'all_enemies' | 'self';

export interface CombatStats {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  atk: number;
  def: number;
  spd: number;
}

export interface SkillDefinition {
  id: string;
  name: string;
  description: string;
  mpCost: number;
  chaosCost: number;
  isChaosSkill: boolean;
  targetType: SkillTargetType;
  powerMultiplier: number;
  healAmount?: number;
  chaosGainOnUse?: number;
}

export interface MonsterActionPattern {
  id: string;
  type: 'ATTACK' | 'SKILL' | 'DEFEND';
  name: string;
  powerMultiplier: number;
  weight: number;
  minHpRatio?: number;
  maxHpRatio?: number;
}

export interface MonsterDefinition {
  id: string;
  name: string;
  title: string;
  level: number;
  stats: CombatStats;
  expReward: number;
  goldReward: number;
  lootTable: readonly LootDropEntry[];
  spriteId: 'slime' | 'goblin_scout' | 'corrupted_wolf';
  aiPattern: readonly MonsterActionPattern[];
}

export interface Combatant {
  id: string;
  definitionId: string;
  name: string;
  isPlayer: boolean;
  stats: CombatStats;
  chaosGauge: number;
  maxChaosGauge: number;
  isDefending: boolean;
  alive: boolean;
}

export interface BattleAction {
  actorId: string;
  type: BattleActionType;
  targetId?: string;
  skillId?: string;
  itemId?: string;
  /** Khusus pola skill monster dari MonsterActionPattern */
  enemyPattern?: MonsterActionPattern;
}

export interface CombatLogEntry {
  turn: number;
  actorName: string;
  message: string;
  kind: 'info' | 'damage' | 'heal' | 'chaos' | 'status' | 'system';
}

export interface BattleRewards {
  exp: number;
  gold: number;
  defeatedMonsterIds: readonly string[];
  droppedItems: readonly InventoryEntry[];
}

export interface BattleState {
  phase: BattlePhase;
  turnNumber: number;
  player: Combatant;
  enemies: readonly Combatant[];
  inventory: readonly InventoryEntry[];
  turnOrder: readonly string[];
  activeTurnIndex: number;
  activeUnitId: string | null;
  log: readonly CombatLogEntry[];
  rewards: BattleRewards | null;
}

export interface PlayerBattleInput {
  id?: string;
  name: string;
  stats: CombatStats;
  equipped?: EquippedItems;
  inventory?: readonly InventoryEntry[];
  chaosGauge?: number;
  maxChaosGauge?: number;
}
