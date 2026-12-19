import type {
  ActiveQuest,
  QuestDefinition,
  QuestObjectiveDefinition,
  StoryState,
} from '../../types/quest';

export type QuestRegistry = Readonly<Record<string, QuestDefinition>>;

export interface QuestEventResult {
  story: StoryState;
  completedQuestIds: string[];
  startedQuestIds: string[];
}

function buildInitialProgress(
  questDef: QuestDefinition,
): Record<string, number> {
  const progress: Record<string, number> = {};
  for (const obj of questDef.objectives) {
    progress[obj.id] = 0;
  }
  return progress;
}

function isObjectiveComplete(
  activeQuest: ActiveQuest,
  objective: QuestObjectiveDefinition,
): boolean {
  const current = activeQuest.objectiveProgress[objective.id] ?? 0;
  return current >= objective.requiredCount;
}

function arePrerequisitesMet(
  activeQuest: ActiveQuest,
  questDef: QuestDefinition,
  objective: QuestObjectiveDefinition,
): boolean {
  if (!objective.requiresObjectiveIds || objective.requiresObjectiveIds.length === 0) {
    return true;
  }

  return objective.requiresObjectiveIds.every((reqId) => {
    const reqObj = questDef.objectives.find((o) => o.id === reqId);
    if (!reqObj) return false;
    return isObjectiveComplete(activeQuest, reqObj);
  });
}

export function createInitialStoryState(
  registry: QuestRegistry,
  initialQuestIds: readonly string[] = [],
): StoryState {
  let state: StoryState = {
    storyFlags: {},
    activeQuests: [],
    completedQuestIds: [],
  };

  for (const questId of initialQuestIds) {
    const def = registry[questId];
    if (def) {
      state = startQuest(state, def);
    }
  }

  return state;
}

export function hasStoryFlag(state: StoryState, flag: string): boolean {
  return state.storyFlags[flag] === true;
}

export function setStoryFlag(
  state: StoryState,
  flag: string,
  value = true,
): StoryState {
  return {
    ...state,
    storyFlags: {
      ...state.storyFlags,
      [flag]: value,
    },
  };
}

export function isQuestActive(state: StoryState, questId: string): boolean {
  return state.activeQuests.some((q) => q.questId === questId);
}

export function isQuestCompleted(state: StoryState, questId: string): boolean {
  return state.completedQuestIds.includes(questId);
}

export function startQuest(
  state: StoryState,
  questDef: QuestDefinition,
): StoryState {
  if (
    isQuestActive(state, questDef.id) ||
    isQuestCompleted(state, questDef.id)
  ) {
    return state;
  }

  const newActive: ActiveQuest = {
    questId: questDef.id,
    objectiveProgress: buildInitialProgress(questDef),
  };

  return {
    ...state,
    activeQuests: [...state.activeQuests, newActive],
  };
}

export function isQuestReadyToComplete(
  activeQuest: ActiveQuest,
  questDef: QuestDefinition,
): boolean {
  return questDef.objectives.every((obj) =>
    isObjectiveComplete(activeQuest, obj),
  );
}

export function completeQuest(
  state: StoryState,
  questDef: QuestDefinition,
  registry: QuestRegistry,
): QuestEventResult {
  if (!isQuestActive(state, questDef.id)) {
    return {
      story: state,
      completedQuestIds: [],
      startedQuestIds: [],
    };
  }

  let nextState: StoryState = {
    storyFlags: { ...state.storyFlags },
    activeQuests: state.activeQuests.filter((q) => q.questId !== questDef.id),
    completedQuestIds: [...state.completedQuestIds, questDef.id],
  };

  if (questDef.onCompleteFlags) {
    for (const flag of questDef.onCompleteFlags) {
      nextState = setStoryFlag(nextState, flag, true);
    }
  }

  const startedQuestIds: string[] = [];
  if (questDef.nextQuestId) {
    const nextDef = registry[questDef.nextQuestId];
    if (
      nextDef &&
      !isQuestActive(nextState, nextDef.id) &&
      !isQuestCompleted(nextState, nextDef.id)
    ) {
      nextState = startQuest(nextState, nextDef);
      startedQuestIds.push(nextDef.id);
    }
  }

  return {
    story: nextState,
    completedQuestIds: [questDef.id],
    startedQuestIds,
  };
}

function advanceObjectivesByType(
  state: StoryState,
  type: QuestObjectiveDefinition['type'],
  targetId: string,
  amount: number,
  registry: QuestRegistry,
): QuestEventResult {
  const updatedActiveQuests: ActiveQuest[] = [];
  const questsToComplete: QuestDefinition[] = [];

  for (const activeQuest of state.activeQuests) {
    const questDef = registry[activeQuest.questId];
    if (!questDef) {
      updatedActiveQuests.push(activeQuest);
      continue;
    }

    let changed = false;
    const nextProgress = { ...activeQuest.objectiveProgress };

    for (const obj of questDef.objectives) {
      if (obj.type !== type || obj.targetId !== targetId) continue;
      if (!arePrerequisitesMet(activeQuest, questDef, obj)) continue;

      const current = nextProgress[obj.id] ?? 0;
      if (current < obj.requiredCount) {
        nextProgress[obj.id] = Math.min(obj.requiredCount, current + amount);
        changed = true;
      }
    }

    const updatedQuest: ActiveQuest = changed
      ? { ...activeQuest, objectiveProgress: nextProgress }
      : activeQuest;

    updatedActiveQuests.push(updatedQuest);

    if (isQuestReadyToComplete(updatedQuest, questDef)) {
      questsToComplete.push(questDef);
    }
  }

  let workingState: StoryState = {
    ...state,
    activeQuests: updatedActiveQuests,
  };

  const completedQuestIds: string[] = [];
  const startedQuestIds: string[] = [];

  for (const questDef of questsToComplete) {
    const res = completeQuest(workingState, questDef, registry);
    workingState = res.story;
    completedQuestIds.push(...res.completedQuestIds);
    startedQuestIds.push(...res.startedQuestIds);
  }

  return {
    story: workingState,
    completedQuestIds,
    startedQuestIds,
  };
}

/**
 * Mencatat interaksi dialog dengan NPC:
 * - Menyetel storyFlag `talked_to_<npcId>`
 * - Memajukan objektif bertipe `talk`
 * - Otomatis menyelesaikan quest yang terpenuhi & memicu quest lanjutan (`nextQuestId`)
 */
export function processNpcTalk(
  state: StoryState,
  npcId: string,
  registry: QuestRegistry,
): QuestEventResult {
  const flaggedState = setStoryFlag(state, `talked_to_${npcId}`, true);
  return advanceObjectivesByType(flaggedState, 'talk', npcId, 1, registry);
}

/**
 * Mencatat kemenangan melawan monster untuk objektif bertipe `defeat`.
 */
export function processEnemyDefeat(
  state: StoryState,
  enemyId: string,
  count: number,
  registry: QuestRegistry,
): QuestEventResult {
  return advanceObjectivesByType(state, 'defeat', enemyId, count, registry);
}
