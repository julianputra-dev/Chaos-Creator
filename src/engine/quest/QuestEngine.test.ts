import { describe, expect, it } from 'vitest';
import {
  resolveNpcDialogue,
  STARTER_VILLAGE_NPCS,
} from '../../data/story/chapter1Dialogues';
import {
  CHAPTER1_QUESTS,
  QUEST_IDS,
  STORY_FLAGS,
} from '../../data/story/chapter1Quests';
import { useGameStore } from '../../stores/useGameStore';
import {
  createInitialStoryState,
  hasStoryFlag,
  isQuestActive,
  isQuestCompleted,
  processEnemyDefeat,
  processNpcTalk,
  setStoryFlag,
} from './QuestEngine';

describe('Fase 2B: QuestEngine & Dynamic Story Progression', () => {
  it('initializes with main_ch1_first_steps active and manages storyFlags', () => {
    let story = createInitialStoryState(CHAPTER1_QUESTS, [
      QUEST_IDS.FIRST_STEPS,
    ]);

    expect(isQuestActive(story, QUEST_IDS.FIRST_STEPS)).toBe(true);
    expect(isQuestCompleted(story, QUEST_IDS.FIRST_STEPS)).toBe(false);
    expect(hasStoryFlag(story, STORY_FLAGS.SLIME_TRIAL_ACCEPTED)).toBe(false);

    story = setStoryFlag(story, 'custom_flag', true);
    expect(hasStoryFlag(story, 'custom_flag')).toBe(true);
  });

  it('completes Langkah Pertama and auto-starts Ujian Petualang after talking to Aria', () => {
    const initial = createInitialStoryState(CHAPTER1_QUESTS, [
      QUEST_IDS.FIRST_STEPS,
    ]);

    const res = processNpcTalk(
      initial,
      'npc_guild_receptionist',
      CHAPTER1_QUESTS,
    );

    expect(res.completedQuestIds).toEqual([QUEST_IDS.FIRST_STEPS]);
    expect(res.startedQuestIds).toEqual([QUEST_IDS.SLIME_TRIAL]);
    expect(isQuestCompleted(res.story, QUEST_IDS.FIRST_STEPS)).toBe(true);
    expect(isQuestActive(res.story, QUEST_IDS.SLIME_TRIAL)).toBe(true);
    expect(hasStoryFlag(res.story, STORY_FLAGS.MET_GUILD_RECEPTIONIST)).toBe(
      true,
    );
    expect(hasStoryFlag(res.story, STORY_FLAGS.SLIME_TRIAL_ACCEPTED)).toBe(
      true,
    );
  });

  it('requires defeating 3 Slimes before reporting back to Aria completes Ujian Petualang', () => {
    const initial = createInitialStoryState(CHAPTER1_QUESTS, [
      QUEST_IDS.FIRST_STEPS,
    ]);
    const afterAriaIntro = processNpcTalk(
      initial,
      'npc_guild_receptionist',
      CHAPTER1_QUESTS,
    ).story;

    // Bicara lagi dengan Aria sebelum mengalahkan 3 Slime -> quest belum boleh selesai
    const earlyReport = processNpcTalk(
      afterAriaIntro,
      'npc_guild_receptionist',
      CHAPTER1_QUESTS,
    );
    expect(earlyReport.completedQuestIds).toHaveLength(0);
    expect(isQuestActive(earlyReport.story, QUEST_IDS.SLIME_TRIAL)).toBe(true);

    // Kalahkan 3 Slime -> objektif defeat penuh (3/3), masih perlu lapor ke Aria
    const afterSlimes = processEnemyDefeat(
      earlyReport.story,
      'slime',
      3,
      CHAPTER1_QUESTS,
    );
    expect(isQuestActive(afterSlimes.story, QUEST_IDS.SLIME_TRIAL)).toBe(true);
    const activeTrial = afterSlimes.story.activeQuests.find(
      (q) => q.questId === QUEST_IDS.SLIME_TRIAL,
    );
    expect(activeTrial?.objectiveProgress['defeat_forest_slimes']).toBe(3);

    // Lapor ke Aria setelah 3/3 Slime -> quest selesai
    const finalReport = processNpcTalk(
      afterSlimes.story,
      'npc_guild_receptionist',
      CHAPTER1_QUESTS,
    );
    expect(finalReport.completedQuestIds).toEqual([QUEST_IDS.SLIME_TRIAL]);
    expect(isQuestCompleted(finalReport.story, QUEST_IDS.SLIME_TRIAL)).toBe(
      true,
    );
    expect(
      hasStoryFlag(finalReport.story, STORY_FLAGS.SLIME_TRIAL_COMPLETED),
    ).toBe(true);
  });

  it('switches NPC dialogues dynamically in useGameStore (including Gate Guard directions)', () => {
    const aria = STARTER_VILLAGE_NPCS.find(
      (n) => n.id === 'npc_guild_receptionist',
    );
    const guard = STARTER_VILLAGE_NPCS.find((n) => n.id === 'npc_gate_guard');
    expect(aria).toBeDefined();
    expect(guard).toBeDefined();
    if (!aria || !guard) return;

    useGameStore.getState().startNewGame();

    // Sebelum menerima quest dari Aria, Penjaga Gerbang memakai dialog intro
    const guardBefore = resolveNpcDialogue(
      guard,
      useGameStore.getState().story,
    );
    expect(guardBefore?.id).toBe('gate_guard_intro');

    // Mulai dan selesaikan dialog dengan Aria
    useGameStore.getState().startDialogue(aria);
    const totalLines =
      useGameStore.getState().activeDialogue?.lines.length ?? 0;
    for (let i = 0; i < totalLines; i++) {
      useGameStore.getState().advanceDialogue();
    }

    // Quest otomatis berubah ke Ujian Petualang & dialog Penjaga Gerbang kini memberi petunjuk Hutan
    const storyAfter = useGameStore.getState().story;
    expect(isQuestCompleted(storyAfter, QUEST_IDS.FIRST_STEPS)).toBe(true);
    expect(isQuestActive(storyAfter, QUEST_IDS.SLIME_TRIAL)).toBe(true);

    const guardAfter = resolveNpcDialogue(guard, storyAfter);
    expect(guardAfter?.id).toBe('gate_guard_trial_directions');

    const ariaAfter = resolveNpcDialogue(aria, storyAfter);
    expect(ariaAfter?.id).toBe('guild_receptionist_trial_active');

    // Reset state
    useGameStore.getState().setScene('TITLE_SCREEN');
  });
});
