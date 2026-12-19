import type { DialogueScript, NpcEntity } from '../../types/dialogue';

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
        text: 'Pantas saja! Dalam arsip kuno Guild, sosok dari dunia lain yang membawa resonansi seperti itu disebut "Chaos Creator".',
      },
      {
        speakerName: 'Aria',
        speakerTitle: 'Resepsionis Guild',
        portraitId: 'guild_receptionist',
        text: 'Jangan buru-buru dulu—tenangkan dirimu, kenali Desa Awal, dan bicaralah dengan Kepala Desa Aldric jika kamu ingin memahami dunia Aethelgard.',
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
        text: 'Bisa jadi, Nak. Kekuatan Chaos di dalam dirimu mungkin satu-satunya kunci untuk menutupnya. Persiapkan dirimu dengan santai sebelum melangkah ke timur.',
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
        text: 'Belakangan banyak monster berkeliaran di sana. Kalau kamu hanya ingin melihat-lihat suasana hutan, tetaplah di dekat jalur utama!',
      },
      {
        speakerName: 'Protagonis',
        speakerTitle: 'Pengembara Isekai',
        portraitId: 'protagonist',
        text: 'Dimengerti, Pak Garrick. Aku akan berhati-hati saat menjelajah.',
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
