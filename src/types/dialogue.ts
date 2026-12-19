import type { Direction, TilePosition } from './map';

export type PortraitId =
  | 'protagonist'
  | 'guild_receptionist'
  | 'village_chief'
  | 'gate_guard';

export type NpcSpriteStyle =
  | 'guild_receptionist'
  | 'village_chief'
  | 'gate_guard';

export interface DialogueLine {
  speakerName: string;
  speakerTitle?: string;
  portraitId: PortraitId;
  text: string;
}

export interface DialogueScript {
  id: string;
  lines: readonly DialogueLine[];
}

export interface NpcEntity {
  id: string;
  name: string;
  title: string;
  position: TilePosition;
  facing: Direction;
  spriteStyle: NpcSpriteStyle;
  dialogueId: string;
}
