import { describe, expect, it } from 'vitest';
import { starterVillageMap } from '../../data/maps';
import {
  getDialogueById,
  STARTER_VILLAGE_NPCS,
} from '../../data/story/chapter1Dialogues';
import { useGameStore } from '../../stores/useGameStore';
import { isTileSolid } from '../../types/map';
import { attemptMove, findInteractableNpc } from './movement';

describe('Fase 2A: NPCs, Collision & Dialogue State', () => {
  it('places 3 valid NPCs in Desa Awal with non-solid tiles and existing dialogue scripts', () => {
    expect(STARTER_VILLAGE_NPCS).toHaveLength(3);
    expect(starterVillageMap.npcs).toHaveLength(3);

    for (const npc of STARTER_VILLAGE_NPCS) {
      const tile = starterVillageMap.tiles[npc.position.y]?.[npc.position.x];
      expect(tile).toBeDefined();
      expect(tile ? isTileSolid(tile) : true).toBe(false);

      const script = getDialogueById(npc.dialogueId);
      expect(script).not.toBeNull();
      expect(script?.lines.length).toBeGreaterThan(0);
    }
  });

  it('blocks player movement when colliding with an NPC', () => {
    const guildNpc = STARTER_VILLAGE_NPCS.find(
      (n) => n.id === 'npc_guild_receptionist',
    );
    expect(guildNpc).toBeDefined();
    if (!guildNpc) return;

    // Berdiri tepat di bawah NPC lalu coba jalan ke atas (menabrak NPC)
    const belowPos = { x: guildNpc.position.x, y: guildNpc.position.y + 1 };
    const moveResult = attemptMove(starterVillageMap, belowPos, 'up');

    expect(moveResult.moved).toBe(false);
    expect(moveResult.position).toEqual(belowPos);
    expect(moveResult.facing).toBe('up');
  });

  it('finds nearby interactable NPCs when facing or adjacent', () => {
    const chief = STARTER_VILLAGE_NPCS.find(
      (n) => n.id === 'npc_village_chief',
    );
    expect(chief).toBeDefined();
    if (!chief) return;

    const belowChief = { x: chief.position.x, y: chief.position.y + 1 };
    const foundFacing = findInteractableNpc(
      starterVillageMap,
      belowChief,
      'up',
    );
    expect(foundFacing?.id).toBe(chief.id);

    // Tetap terdeteksi jika bersebelahan walau menghadap arah lain
    const foundAdjacent = findInteractableNpc(
      starterVillageMap,
      belowChief,
      'left',
    );
    expect(foundAdjacent?.id).toBe(chief.id);

    // Tidak ada NPC di titik spawn tengah desa
    expect(
      findInteractableNpc(starterVillageMap, starterVillageMap.spawn, 'down'),
    ).toBeNull();
  });

  it('locks player movement during DIALOGUE and returns to EXPLORATION after last line', () => {
    const guard = STARTER_VILLAGE_NPCS.find((n) => n.id === 'npc_gate_guard');
    expect(guard).toBeDefined();
    if (!guard) return;

    const store = useGameStore.getState();
    store.startNewGame();
    const posBefore = useGameStore.getState().playerPosition;

    const started = useGameStore.getState().startDialogue(guard);
    expect(started).toBe(true);
    expect(useGameStore.getState().currentScene).toBe('DIALOGUE');

    // Pergerakan harus terkunci selama DIALOGUE
    const blockedMove = useGameStore.getState().movePlayer('right');
    expect(blockedMove.moved).toBe(false);
    expect(useGameStore.getState().playerPosition).toEqual(posBefore);

    // Lanjutkan seluruh baris dialog hingga selesai
    const lineCount =
      useGameStore.getState().activeDialogue?.lines.length ?? 0;
    for (let i = 0; i < lineCount; i++) {
      useGameStore.getState().advanceDialogue();
    }

    expect(useGameStore.getState().currentScene).toBe('EXPLORATION');
    expect(useGameStore.getState().activeDialogue).toBeNull();

    // Setelah dialog selesai, karakter bisa bergerak lagi
    const freeMove = useGameStore.getState().movePlayer('right');
    expect(freeMove.moved).toBe(true);

    // Reset state
    useGameStore.getState().setScene('TITLE_SCREEN');
  });
});
