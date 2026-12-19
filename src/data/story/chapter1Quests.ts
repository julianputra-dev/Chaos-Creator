import type { QuestRegistry } from '../../engine/quest/QuestEngine';
import type { QuestDefinition } from '../../types/quest';

export const QUEST_IDS = {
  FIRST_STEPS: 'main_ch1_first_steps',
  SLIME_TRIAL: 'main_ch1_slime_trial',
} as const;

export const STORY_FLAGS = {
  MET_GUILD_RECEPTIONIST: 'met_guild_receptionist',
  SLIME_TRIAL_ACCEPTED: 'slime_trial_accepted',
  SLIME_TRIAL_COMPLETED: 'slime_trial_completed',
} as const;

export const CHAPTER1_QUEST_LIST: readonly QuestDefinition[] = [
  {
    id: QUEST_IDS.FIRST_STEPS,
    title: 'Langkah Pertama di Dunia Baru',
    description:
      'Kamu terbangun di Desa Awal dengan tanda Chaos misterius. Temui Aria di Balai Guild untuk mencari petunjuk.',
    isMainQuest: true,
    objectives: [
      {
        id: 'talk_guild_aria',
        type: 'talk',
        targetId: 'npc_guild_receptionist',
        description: 'Bicara dengan Aria (Resepsionis Guild)',
        requiredCount: 1,
      },
    ],
    onCompleteFlags: [
      STORY_FLAGS.MET_GUILD_RECEPTIONIST,
      STORY_FLAGS.SLIME_TRIAL_ACCEPTED,
    ],
    nextQuestId: QUEST_IDS.SLIME_TRIAL,
  },
  {
    id: QUEST_IDS.SLIME_TRIAL,
    title: 'Ujian Petualang: Kalahkan 3 Slime di Hutan Pinggiran',
    description:
      'Buktikan kemampuanmu sebagai petualang baru dengan mengalahkan 3 Slime di Hutan Pinggiran, lalu lapor kembali ke Aria.',
    isMainQuest: true,
    objectives: [
      {
        id: 'defeat_forest_slimes',
        type: 'defeat',
        targetId: 'slime',
        description: 'Kalahkan Slime di Hutan Pinggiran',
        requiredCount: 3,
      },
      {
        id: 'report_back_aria',
        type: 'talk',
        targetId: 'npc_guild_receptionist',
        description: 'Lapor kembali ke Aria di Balai Guild',
        requiredCount: 1,
        requiresObjectiveIds: ['defeat_forest_slimes'],
      },
    ],
    onCompleteFlags: [STORY_FLAGS.SLIME_TRIAL_COMPLETED],
  },
];

export const CHAPTER1_QUESTS: QuestRegistry = Object.fromEntries(
  CHAPTER1_QUEST_LIST.map((quest) => [quest.id, quest]),
);

export function getQuestDefinition(questId: string): QuestDefinition | null {
  return CHAPTER1_QUESTS[questId] ?? null;
}
