import { z } from 'zod';

export const GameSceneSchema = z.enum([
  'TITLE_SCREEN',
  'EXPLORATION',
  'DIALOGUE',
  'BATTLE',
  'MENU',
  'GAME_OVER',
]);

export type GameScene = z.infer<typeof GameSceneSchema>;
