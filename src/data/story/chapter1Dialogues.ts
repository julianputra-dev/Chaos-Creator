import { hasStoryFlag } from '../../engine/quest/QuestEngine';
import type { DialogueScript, NpcEntity } from '../../types/dialogue';
import type { StoryState } from '../../types/quest';
import { STORY_FLAGS } from './chapter1Quests';

export const CHAPTER1_DIALOGUES: Record<string, DialogueScript> = {
  guild_receptionist_intro: {
    id: 'guild_receptionist_intro',
    lines: [
      {
        speakerName: 'Aria',
        speakerTitle: 'Resepsionis Guild',
        portraitId: 'guild_receptionist',
        text: 'Selamat datang di Balai Guild Desa Awal! Eh—tunggu sebentar... aura ungu yang menyala di tanganmu itu bukan sihir biasa.',
      },
      {
        speakerName: 'Protagonis',
        speakerTitle: 'Pengembara Isekai',
        portraitId: 'protagonist',
        text: 'Aku baru saja terbangun di dunia ini setelah cahaya aneh menelanku. Tanda ini muncul sendiri di tanganku...',
      },
      {
        speakerName: 'Aria',
        speakerTitle: 'Resepsionis Guild',
        portraitId: 'guild_receptionist',
        text: 'Dalam arsip kuno Guild, sosok dari dunia lain yang membawa resonansi seperti itu disebut "Chaos Creator"!',
      },
      {
        speakerName: 'Aria',
        speakerTitle: 'Resepsionis Guild',
        portraitId: 'guild_receptionist',
        text: 'Baiklah, aku akan mendaftarkanmu sebagai petualang resmi! Sebagai Ujian Petualang pertamamu, pergilah ke Hutan Pinggiran di timur dan kalahkan 3 Slime.',
      },
    ],
  },
  guild_receptionist_trial_active: {
    id: 'guild_receptionist_trial_active',
    lines: [
      {
        speakerName: 'Aria',
        speakerTitle: 'Resepsionis Guild',
        portraitId: 'guild_receptionist',
        text: 'Ujian Petualangmu sudah aktif! Ikuti jalan utama ke arah timur menuju portal ungu untuk masuk ke Hutan Pinggiran.',
      },
      {
        speakerName: 'Aria',
        speakerTitle: 'Resepsionis Guild',
        portraitId: 'guild_receptionist',
        text: 'Kalahkan 3 Slime di sana lalu lapor kembali padaku. Jika bingung arahnya, tanyakan saja pada Penjaga Gerbang Garrick di timur desa!',
      },
    ],
  },
  guild_receptionist_trial_complete: {
    id: 'guild_receptionist_trial_complete',
    lines: [
      {
        speakerName: 'Aria',
        speakerTitle: 'Resepsionis Guild',
        portraitId: 'guild_receptionist',
        text: 'Luar biasa! Kamu berhasil mengalahkan 3 Slime di Hutan Pinggiran dengan tenang dan penuh strategi!',
      },
      {
        speakerName: 'Aria',
        speakerTitle: 'Resepsionis Guild',
        portraitId: 'guild_receptionist',
        text: 'Selamat! Kamu resmi lulus Ujian Petualang Desa Awal. Kekuatan Chaos Creator-mu mulai bangkit!',
      },
    ],
  },
  village_chief_intro: {
    id: 'village_chief_intro',
    lines: [
      {
        speakerName: 'Tetua Aldric',
        speakerTitle: 'Kepala Desa Awal',
        portraitId: 'village_chief',
        text: 'Hoho, jadi kamulah pemuda yang jatuh bersama bintang ungu semalam? Syukurlah kamu baik-baik saja, Nak.',
      },
      {
        speakerName: 'Tetua Aldric',
        speakerTitle: 'Kepala Desa Awal',
        portraitId: 'village_chief',
        text: 'Sejak retakan langit muncul di Hutan Pinggiran sebelah timur, para Slime dan serigala liar mulai bertingkah aneh.',
      },
      {
        speakerName: 'Protagonis',
        speakerTitle: 'Pengembara Isekai',
        portraitId: 'protagonist',
        text: 'Retakan langit? Apakah itu ada hubungannya dengan alasan aku terlempar ke dunia ini?',
      },
      {
        speakerName: 'Tetua Aldric',
        speakerTitle: 'Kepala Desa Awal',
        portraitId: 'village_chief',
        text: 'Bisa jadi, Nak. Cobalah bicara dengan Aria di Balai Guild sebelah kanan rumahku dulu agar kamu terdaftar resmi sebagai petualang.',
      },
    ],
  },
  village_chief_trial_active: {
    id: 'village_chief_trial_active',
    lines: [
      {
        speakerName: 'Tetua Aldric',
        speakerTitle: 'Kepala Desa Awal',
        portraitId: 'village_chief',
        text: 'Oh, kamu sudah menerima Ujian Petualang dari Aria? Bagus sekali, Nak!',
      },
      {
        speakerName: 'Tetua Aldric',
        speakerTitle: 'Kepala Desa Awal',
        portraitId: 'village_chief',
        text: 'Hutan Pinggiran ada di balik gerbang timur. Tetap tenang dan jangan terburu-buru saat menghadapi para Slime di sana.',
      },
    ],
  },
  gate_guard_intro: {
    id: 'gate_guard_intro',
    lines: [
      {
        speakerName: 'Garrick',
        speakerTitle: 'Penjaga Gerbang Timur',
        portraitId: 'gate_guard',
        text: 'Berhenti sebentar, petualang baru! Di balik portal ungu sebelah timur ini adalah Hutan Pinggiran.',
      },
      {
        speakerName: 'Garrick',
        speakerTitle: 'Penjaga Gerbang Timur',
        portraitId: 'gate_guard',
        text: 'Sebaiknya kamu melapor dulu ke Aria, Resepsionis Guild di tengah desa, sebelum berburu monster di luar gerbang!',
      },
    ],
  },
  gate_guard_trial_directions: {
    id: 'gate_guard_trial_directions',
    lines: [
      {
        speakerName: 'Garrick',
        speakerTitle: 'Penjaga Gerbang Timur',
        portraitId: 'gate_guard',
        text: 'Aha! Kamu sudah mendapat tugas Ujian Petualang dari Aria ya? Bagus, sekarang kamu resmi boleh berburu di luar desa!',
      },
      {
        speakerName: 'Garrick',
        speakerTitle: 'Penjaga Gerbang Timur',
        portraitId: 'gate_guard',
        text: 'Petunjuk arah: lurus saja ke kanan melewati portal ungu di sebelahku. Kamu akan langsung tiba di jalur utama Hutan Pinggiran tempat para Slime sering muncul.',
      },
      {
        speakerName: 'Protagonis',
        speakerTitle: 'Pengembara Isekai',
        portraitId: 'protagonist',
        text: 'Terima kasih petunjuknya, Pak Garrick! Aku segera menuju Hutan Pinggiran.',
      },
    ],
  },
};

export const STARTER_VILLAGE_NPCS: readonly NpcEntity[] = [
  {
    id: 'npc_village_chief',
    name: 'Tetua Aldric',
    title: 'Kepala Desa',
    position: { x: 5, y: 3 },
    facing: 'down',
    spriteStyle: 'village_chief',
    dialogueId: 'village_chief_intro',
  },
  {
    id: 'npc_guild_receptionist',
    name: 'Aria',
    title: 'Resepsionis Guild',
    position: { x: 15, y: 3 },
    facing: 'down',
    spriteStyle: 'guild_receptionist',
    dialogueId: 'guild_receptionist_intro',
  },
  {
    id: 'npc_gate_guard',
    name: 'Garrick',
    title: 'Penjaga Gerbang',
    position: { x: 20, y: 8 },
    facing: 'down',
    spriteStyle: 'gate_guard',
    dialogueId: 'gate_guard_intro',
  },
];

export function getDialogueById(dialogueId: string): DialogueScript | null {
  return CHAPTER1_DIALOGUES[dialogueId] ?? null;
}

/**
 * Memilih naskah dialog NPC secara dinamis berdasarkan progres storyFlags.
 */
export function resolveNpcDialogue(
  npc: NpcEntity,
  story: StoryState,
): DialogueScript | null {
  const trialAccepted = hasStoryFlag(story, STORY_FLAGS.SLIME_TRIAL_ACCEPTED);
  const trialCompleted = hasStoryFlag(story, STORY_FLAGS.SLIME_TRIAL_COMPLETED);

  if (npc.id === 'npc_guild_receptionist') {
    const trialQuest = story.activeQuests.find(
      (q) => q.questId === 'main_ch1_slime_trial',
    );
    const slimesDefeated =
      trialQuest?.objectiveProgress['defeat_forest_slimes'] ?? 0;

    if (trialCompleted || slimesDefeated >= 3) {
      return getDialogueById('guild_receptionist_trial_complete');
    }
    if (trialAccepted) {
      return getDialogueById('guild_receptionist_trial_active');
    }
  }

  if (trialAccepted) {
    if (npc.id === 'npc_gate_guard') {
      return getDialogueById('gate_guard_trial_directions');
    }
    if (npc.id === 'npc_village_chief') {
      return getDialogueById('village_chief_trial_active');
    }
  }

  return getDialogueById(npc.dialogueId);
}
