export type QuestObjectiveType = 'talk' | 'defeat';

export interface QuestObjectiveDefinition {
  id: string;
  type: QuestObjectiveType;
  targetId: string;
  description: string;
  requiredCount: number;
  /**
   * Opsional: daftar objectiveId lain dalam quest yang sama yang harus selesai dulu
   * sebelum objektif ini dapat bertambah progresnya.
   */
  requiresObjectiveIds?: readonly string[];
}

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  isMainQuest: boolean;
  objectives: readonly QuestObjectiveDefinition[];
  onCompleteFlags?: readonly string[];
  nextQuestId?: string;
}

export interface ActiveQuest {
  questId: string;
  objectiveProgress: Record<string, number>;
}

export interface StoryState {
  storyFlags: Record<string, boolean>;
  activeQuests: readonly ActiveQuest[];
  completedQuestIds: readonly string[];
}
