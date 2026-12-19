import { describe, expect, it } from 'vitest';
import { GameSceneSchema } from '../types/game';
import { useGameStore } from '../stores/useGameStore';

describe('Fase 0 Foundation', () => {
  it('validates game scene enum with Zod', () => {
    expect(GameSceneSchema.parse('TITLE_SCREEN')).toBe('TITLE_SCREEN');
    expect(() => GameSceneSchema.parse('INVALID_SCENE')).toThrow();
  });

  it('initializes useGameStore on TITLE_SCREEN', () => {
    const state = useGameStore.getState();
    expect(state.currentScene).toBe('TITLE_SCREEN');
  });
});
