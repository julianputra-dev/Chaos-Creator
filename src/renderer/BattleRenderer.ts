import { getMonsterDefinition } from '../data/monsters';
import type { BattleState, MonsterDefinition } from '../types/combat';

export const BATTLE_CANVAS_WIDTH = 240;
export const BATTLE_CANVAS_HEIGHT = 112;

const HERO_BATTLE_SPRITE: readonly string[] = [
  '......11111.....',
  '.....1222221....',
  '....122222221...',
  '....122223331...',
  '....122233341...',
  '.....1223333....',
  '....55556655....',
  '...5555676659...',
  '...55556666599..',
  '....5556666..99.',
  '......88688...9.',
  '......88.88.....',
  '......88.88.....',
  '.....111.111....',
  '................',
  '................',
];

const HERO_PALETTE: Record<string, string> = {
  '1': '#1e1b4b',
  '2': '#38bdf8',
  '3': '#fde68a',
  '4': '#0f172a',
  '5': '#c026d3',
  '6': '#334155',
  '7': '#a855f7',
  '8': '#1e293b',
  '9': '#f0abfc',
};

const MONSTER_SPRITES: Record<MonsterDefinition['spriteId'], readonly string[]> =
  {
    slime: [
      '................',
      '................',
      '.....111111.....',
      '...1122222211...',
      '..122332222221..',
      '..123322222221..',
      '.12222222222221.',
      '.12244222442221.',
      '.12245222452221.',
      '.12222222222221.',
      '.16622222222661.',
      '..166666666661..',
      '...1111111111...',
      '................',
    ],
    goblin_scout: [
      '....11....11....',
      '...1221111221...',
      '....12222221....',
      '....12422421....',
      '.....122221.....',
      '....13333331....',
      '...1335555331...',
      '..612.5555.21...',
      '.66...5555......',
      '..6..155.55.....',
      '.....12...21....',
      '....111...111...',
      '................',
      '................',
    ],
    corrupted_wolf: [
      '...11......11...',
      '...1211111121...',
      '...1222222221...',
      '..122422224221..',
      '..122223322221..',
      '...1222222221...',
      '..155222222551..',
      '.15522222222551.',
      '..122222222221..',
      '...1221..1221...',
      '...121....121...',
      '...111....111...',
      '................',
      '................',
    ],
  };

const MONSTER_PALETTES: Record<
  MonsterDefinition['spriteId'],
  Record<string, string>
> = {
  slime: {
    '1': '#0c4a6e',
    '2': '#38bdf8',
    '3': '#bae6fd',
    '4': '#0f172a',
    '5': '#ffffff',
    '6': '#0284c7',
  },
  goblin_scout: {
    '1': '#14532d',
    '2': '#4ade80',
    '3': '#78350f',
    '4': '#dc2626',
    '5': '#92400e',
    '6': '#e2e8f0',
  },
  corrupted_wolf: {
    '1': '#1e1b4b',
    '2': '#581c87',
    '3': '#f43f5e',
    '4': '#f0abfc',
    '5': '#a855f7',
  },
};

function drawScaledMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: readonly string[],
  palette: Record<string, string>,
  x: number,
  y: number,
  scale: number,
): void {
  const startX = Math.floor(x);
  const startY = Math.floor(y);

  for (let row = 0; row < matrix.length; row++) {
    const line = matrix[row];
    if (!line) continue;
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (!ch || ch === '.') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(startX + col * scale, startY + row * scale, scale, scale);
    }
  }
}

/**
 * Merender arena pertarungan 2D Pixel Art dengan `imageSmoothingEnabled = false`.
 */
export function renderBattleArena(
  ctx: CanvasRenderingContext2D,
  battle: BattleState,
  selectedTargetId: string | null,
  elapsedSeconds: number,
): void {
  ctx.imageSmoothingEnabled = false;

  // 1. Langit senja Hutan Pinggiran (banded pixel sky)
  const skyBands = ['#0b1026', '#161b3d', '#242254', '#332863'];
  for (let i = 0; i < skyBands.length; i++) {
    const color = skyBands[i];
    if (!color) continue;
    ctx.fillStyle = color;
    ctx.fillRect(0, i * 16, BATTLE_CANVAS_WIDTH, 16);
  }

  // 2. Siluet pepohonan hutan di latar belakang
  ctx.fillStyle = '#0f2920';
  for (let x = 0; x < BATTLE_CANVAS_WIDTH; x += 14) {
    const h = 18 + ((x * 7) % 12);
    ctx.fillRect(x, 62 - h, 10, h);
    ctx.fillRect(x + 2, 58 - h, 6, 4);
  }

  // 3. Lapangan rumput & tanah arena pertarungan
  ctx.fillStyle = '#1d5e34';
  ctx.fillRect(0, 62, BATTLE_CANVAS_WIDTH, 10);
  ctx.fillStyle = '#257540';
  ctx.fillRect(0, 72, BATTLE_CANVAS_WIDTH, 40);
  ctx.fillStyle = '#1b4f2d';
  for (let x = 6; x < BATTLE_CANVAS_WIDTH; x += 18) {
    ctx.fillRect(x, 78, 6, 2);
    ctx.fillRect(x + 8, 96, 5, 2);
  }

  // 4. Protagonis di sisi kiri
  const playerX = 34;
  const playerY = 58;
  const isPlayerTurn =
    battle.phase === 'AWAITING_ACTION' &&
    battle.activeUnitId === battle.player.id;

  // Lingkaran penanda giliran aktif protagonis
  if (isPlayerTurn) {
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(playerX + 4, playerY + 28, 24, 4);
  }
  // Bayangan
  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.fillRect(playerX + 6, playerY + 27, 20, 4);

  const playerBob = battle.player.alive ? Math.floor(elapsedSeconds * 2) % 2 : 0;
  drawScaledMatrix(
    ctx,
    HERO_BATTLE_SPRITE,
    HERO_PALETTE,
    playerX,
    playerY + playerBob,
    2,
  );

  // Aura perisai saat DEFEND
  if (battle.player.isDefending && battle.player.alive) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.strokeRect(playerX + 1, playerY - 1, 30, 31);
  }

  // 5. 1-3 Musuh di sisi kanan
  const enemySlots: ReadonlyArray<{ x: number; y: number }> =
    battle.enemies.length === 1
      ? [{ x: 164, y: 60 }]
      : battle.enemies.length === 2
        ? [
            { x: 146, y: 54 },
            { x: 184, y: 66 },
          ]
        : [
            { x: 136, y: 50 },
            { x: 170, y: 62 },
            { x: 198, y: 54 },
          ];

  battle.enemies.forEach((enemy, index) => {
    if (!enemy.alive) return;
    const slot = enemySlots[index] ?? { x: 164, y: 60 };
    const def = getMonsterDefinition(enemy.definitionId);
    const isEnemyTurn =
      battle.phase === 'AWAITING_ACTION' && battle.activeUnitId === enemy.id;
    const isSelected = selectedTargetId === enemy.id;

    // Lingkaran penanda giliran aktif musuh
    if (isEnemyTurn) {
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(slot.x + 3, slot.y + 25, 26, 4);
    }

    // Bayangan
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(slot.x + 5, slot.y + 24, 22, 4);

    const bob = -(Math.floor(elapsedSeconds * 2.5 + index) % 2);
    drawScaledMatrix(
      ctx,
      MONSTER_SPRITES[def.spriteId],
      MONSTER_PALETTES[def.spriteId],
      slot.x,
      slot.y + bob,
      2,
    );

    // Aura bertahan musuh
    if (enemy.isDefending) {
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 1;
      ctx.strokeRect(slot.x + 1, slot.y - 1, 30, 27);
    }

    // Panah target kuning di atas musuh yang dipilih
    if (isSelected && battle.phase === 'AWAITING_ACTION') {
      const arrowY = slot.y - 10 + (Math.floor(elapsedSeconds * 5) % 2);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(slot.x + 12, arrowY, 8, 6);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(slot.x + 13, arrowY + 1, 6, 2);
      ctx.fillRect(slot.x + 14, arrowY + 3, 4, 1);
      ctx.fillRect(slot.x + 15, arrowY + 4, 2, 1);
    }
  });
}
