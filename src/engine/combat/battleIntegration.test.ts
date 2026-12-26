import { describe, expect, it } from 'vitest';
import { outskirtsForestMap } from '../../data/maps';
import { STARTER_VILLAGE_NPCS } from '../../data/story/chapter1Dialogues';
import { QUEST_IDS } from '../../data/story/chapter1Quests';
import { useBattleStore } from '../../stores/useBattleStore';
import { useGameStore } from '../../stores/useGameStore';
import { isTileSolid } from '../../types/map';

describe('Fase 3B: BattleStore, Forest Encounters & Quest Integration', () => {
  it('places all forest encounters on walkable tiles in Hutan Pinggiran', () => {
    expect(outskirtsForestMap.encounters.length).toBeGreaterThanOrEqual(3);

    for (const enc of outskirtsForestMap.encounters) {
      const tile = outskirtsForestMap.tiles[enc.position.y]?.[enc.position.x];
      expect(tile).toBeDefined();
      expect(tile ? isTileSolid(tile) : true).toBe(false);
      expect(enc.monsterIds.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('triggers BATTLE when touching a forest encounter and updates Slime quest on VICTORY', () => {
    useGameStore.getState().startNewGame();

    // Selesaikan dialog dengan Aria agar quest Ujian Petualang (0/3 Slime) aktif
    const aria = STARTER_VILLAGE_NPCS.find(
      (n) => n.id === 'npc_guild_receptionist',
    );
    expect(aria).toBeDefined();
    if (!aria) return;

    useGameStore.getState().startDialogue(aria);
    const totalLines =
      useGameStore.getState().activeDialogue?.lines.length ?? 0;
    for (let i = 0; i < totalLines; i++) {
      useGameStore.getState().advanceDialogue();
    }

    // Pindahkan pemain tepat di sebelah kiri encounter Slime pertama (6, 9) -> encounter di (7, 9)
    useGameStore.setState({
      currentMapId: 'outskirts_forest',
      playerPosition: { x: 6, y: 9 },
      playerStats: {
        hp: 80,
        maxHp: 80,
        mp: 30,
        maxMp: 30,
        atk: 60, // kuat agar langsung menang 1 serangan
        def: 8,
        spd: 15,
      },
    });

    const moveRes = useGameStore.getState().movePlayer('right');
    expect(moveRes.encounterTriggered?.id).toBe('forest_slime_west');
    expect(useGameStore.getState().currentScene).toBe('BATTLE');
    expect(useBattleStore.getState().battle).not.toBeNull();

    // Serang Slime hingga VICTORY
    useBattleStore.getState().performPlayerAction('ATTACK', undefined, () => 0.5);
    const finishedBattle = useBattleStore.getState().battle;
    expect(finishedBattle?.phase).toBe('VICTORY');
    expect(finishedBattle?.rewards?.defeatedMonsterIds).toEqual(['slime']);

    // Selesaikan kemenangan dan sinkronkan ke QuestEngine
    useGameStore
      .getState()
      .finishBattleVictory(
        finishedBattle!.rewards!,
        finishedBattle!.player.stats,
        finishedBattle!.player.chaosGauge,
        useBattleStore.getState().activeEncounterId,
      );

    const gameAfter = useGameStore.getState();
    expect(gameAfter.currentScene).toBe('EXPLORATION');
    expect(gameAfter.defeatedEncounterIds).toContain('forest_slime_west');

    const slimeQuest = gameAfter.story.activeQuests.find(
      (q) => q.questId === QUEST_IDS.SLIME_TRIAL,
    );
    expect(slimeQuest?.objectiveProgress['defeat_forest_slimes']).toBe(1);

    // Reset state
    useGameStore.getState().setScene('TITLE_SCREEN');
  });

  it('transitions to GAME_OVER on defeat and restores player in Desa Awal on retry', () => {
    useGameStore.getState().startNewGame();
    useGameStore.getState().finishBattleDefeat();

    expect(useGameStore.getState().currentScene).toBe('GAME_OVER');
    expect(useGameStore.getState().playerStats.hp).toBe(0);

    useGameStore.getState().retryFromGameOver();
    expect(useGameStore.getState().currentScene).toBe('EXPLORATION');
    expect(useGameStore.getState().currentMapId).toBe('starter_village');
    expect(useGameStore.getState().playerStats.hp).toBe(
      useGameStore.getState().playerStats.maxHp,
    );

    useGameStore.getState().setScene('TITLE_SCREEN');
  });
});
