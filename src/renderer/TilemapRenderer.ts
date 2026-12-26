import type { NpcEntity, NpcSpriteStyle } from '../types/dialogue';
import type { Direction, GameMap, MapEncounter, TileType } from '../types/map';
import type { Camera } from './Camera';

export const EXPLORATION_VIEWPORT_WIDTH = 320;
export const EXPLORATION_VIEWPORT_HEIGHT = 180;

export interface PlayerRenderState {
  worldX: number;
  worldY: number;
  facing: Direction;
  isMoving: boolean;
}

const PLAYER_SPRITES: Record<Direction, readonly string[]> = {
  down: [
    '.....11111......',
    '....1222221.....',
    '...122222221....',
    '...123333321....',
    '...134333431....',
    '....3333333.....',
    '...555666555....',
    '..55667776655...',
    '..5.6677766.5...',
    '....6666666.....',
    '....8866688.....',
    '....88...88.....',
    '....88...88.....',
    '...111...111....',
    '................',
    '................',
  ],
  up: [
    '.....11111......',
    '....1222221.....',
    '...122222221....',
    '...122222221....',
    '...122222221....',
    '....1222221.....',
    '...555555555....',
    '..55555555555...',
    '..5.5555555.5...',
    '....5555555.....',
    '....8855588.....',
    '....88...88.....',
    '....88...88.....',
    '...111...111....',
    '................',
    '................',
  ],
  left: [
    '.....11111......',
    '....1222221.....',
    '...122222221....',
    '...133322221....',
    '...143332221....',
    '....3333221.....',
    '....5566555.....',
    '....56676555....',
    '....56666555....',
    '.....666665.....',
    '.....88688......',
    '.....88.88......',
    '.....88.88......',
    '....111.111.....',
    '................',
    '................',
  ],
  right: [
    '......11111.....',
    '.....1222221....',
    '....122222221...',
    '....122223331...',
    '....122233341...',
    '.....1223333....',
    '.....5556655....',
    '....55567665....',
    '....55566665....',
    '.....566666.....',
    '......88688.....',
    '......88.88.....',
    '......88.88.....',
    '.....111.111....',
    '................',
    '................',
  ],
};

const PLAYER_PALETTE: Record<string, string> = {
  '1': '#1e1b4b',
  '2': '#38bdf8',
  '3': '#fde68a',
  '4': '#0f172a',
  '5': '#c026d3',
  '6': '#334155',
  '7': '#a855f7',
  '8': '#1e293b',
};

const NPC_SPRITE_16X16: readonly string[] = [
  '.....11111......',
  '....1222221.....',
  '...122222221....',
  '...123333321....',
  '...134333431....',
  '....3333333.....',
  '...555666555....',
  '..55667776655...',
  '..5.6666666.5...',
  '....6666666.....',
  '....8866688.....',
  '....88...88.....',
  '....88...88.....',
  '...111...111....',
  '................',
  '................',
];

const NPC_PALETTES: Record<NpcSpriteStyle, Record<string, string>> = {
  guild_receptionist: {
    '1': '#4c0519',
    '2': '#f472b6', // pink anime hair
    '3': '#fde68a', // skin
    '4': '#0f172a', // eyes
    '5': '#059669', // emerald guild cape
    '6': '#10b981', // guild uniform
    '7': '#fbbf24', // gold ribbon
    '8': '#064e3b', // skirt/boots
  },
  village_chief: {
    '1': '#292524',
    '2': '#e2e8f0', // silver hair
    '3': '#fde68a', // skin
    '4': '#1e293b', // eyes
    '5': '#92400e', // elder shawl
    '6': '#d97706', // warm robe
    '7': '#fef3c7', // beard/trim
    '8': '#451a03', // boots
  },
  gate_guard: {
    '1': '#0f172a',
    '2': '#94a3b8', // steel helmet
    '3': '#fde68a', // skin
    '4': '#0f172a', // eyes
    '5': '#1d4ed8', // blue guard cape
    '6': '#cbd5e1', // steel armor
    '7': '#f59e0b', // gold crest
    '8': '#334155', // greaves
  },
};

const MAP_MONSTER_SPRITES: Record<MapEncounter['spriteId'], readonly string[]> =
  {
    slime: [
      '................',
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
      '................',
    ],
    goblin_scout: [
      '................',
      '....11....11....',
      '...1221111221...',
      '....12222221....',
      '....12422421....',
      '.....122221.....',
      '....13333331....',
      '...1335555331...',
      '...12.5555.216..',
      '......5555..66..',
      '.....155.55.6...',
      '.....12...21....',
      '....111...111...',
      '................',
      '................',
      '................',
    ],
    corrupted_wolf: [
      '................',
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
      '................',
    ],
  };

const MAP_MONSTER_PALETTES: Record<
  MapEncounter['spriteId'],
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
    '6': '#cbd5e1',
  },
  corrupted_wolf: {
    '1': '#1e1b4b',
    '2': '#581c87',
    '3': '#f43f5e',
    '4': '#f0abfc',
    '5': '#a855f7',
  },
};

function drawEncounterPlaceholder(
  ctx: CanvasRenderingContext2D,
  encounter: MapEncounter,
  sx: number,
  sy: number,
  elapsedSeconds: number,
): void {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.fillRect(sx + 3, sy + 13, 10, 2);

  const bounce = -(Math.floor(elapsedSeconds * 3 + encounter.position.x) % 2);
  drawPixelSprite(
    ctx,
    MAP_MONSTER_SPRITES[encounter.spriteId],
    MAP_MONSTER_PALETTES[encounter.spriteId],
    sx,
    sy,
    bounce,
  );
}

function drawPixelSprite(
  ctx: CanvasRenderingContext2D,
  sprite: readonly string[],
  palette: Record<string, string>,
  sx: number,
  sy: number,
  yOffset: number,
): void {
  for (let row = 0; row < sprite.length; row++) {
    const line = sprite[row];
    if (!line) continue;
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (!ch || ch === '.') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(sx + col, sy + row + yOffset, 1, 1);
    }
  }
}

function drawGrassTile(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  col: number,
  row: number,
  size: number,
): void {
  ctx.fillStyle = (col + row) % 2 === 0 ? '#2f8f46' : '#2b8541';
  ctx.fillRect(sx, sy, size, size);

  const hash = (col * 31 + row * 17) % 11;
  ctx.fillStyle = '#43aa58';
  ctx.fillRect(sx + 2 + (hash % 4), sy + 3, 1, 2);
  ctx.fillRect(sx + 10 - (hash % 3), sy + 10, 1, 2);

  ctx.fillStyle = '#1f6b33';
  ctx.fillRect(sx + 6, sy + 12, 2, 1);

  if ((col * 13 + row * 7) % 19 === 0) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(sx + 11, sy + 4, 2, 2);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(sx + 11, sy + 4, 1, 1);
  }
}

function drawPathTile(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  col: number,
  row: number,
  size: number,
): void {
  ctx.fillStyle = '#c49a6c';
  ctx.fillRect(sx, sy, size, size);

  ctx.fillStyle = '#d8b48a';
  ctx.fillRect(sx + 2, sy + 2, 4, 2);
  ctx.fillRect(sx + 9, sy + 9, 4, 3);

  ctx.fillStyle = '#9c754b';
  ctx.fillRect(sx + 1, sy + 11, 3, 2);
  ctx.fillRect(sx + 11, sy + 3, 2, 2);
  if ((col + row) % 2 === 0) {
    ctx.fillRect(sx + 6, sy + 6, 2, 1);
  }
}

function drawWaterTile(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  col: number,
  row: number,
  size: number,
  elapsedSeconds: number,
): void {
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(sx, sy, size, size);

  ctx.fillStyle = '#2563eb';
  ctx.fillRect(sx + 1, sy + 1, size - 2, size - 2);

  const waveShift = Math.floor(elapsedSeconds * 2 + col + row) % 4;
  ctx.fillStyle = '#60a5fa';
  ctx.fillRect(sx + 2 + waveShift, sy + 4, 4, 1);
  ctx.fillRect(sx + 8 - waveShift, sy + 11, 5, 1);

  ctx.fillStyle = '#bfdbfe';
  ctx.fillRect(sx + 3 + waveShift, sy + 4, 2, 1);
}

function drawTreeTile(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  col: number,
  row: number,
  size: number,
): void {
  drawGrassTile(ctx, sx, sy, col, row, size);

  ctx.fillStyle = '#14532d';
  ctx.fillRect(sx + 3, sy + 13, 10, 2);

  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(sx + 6, sy + 10, 4, 5);
  ctx.fillStyle = '#7c4d2b';
  ctx.fillRect(sx + 7, sy + 10, 1, 4);

  ctx.fillStyle = '#0f3d20';
  ctx.fillRect(sx + 2, sy + 2, 12, 9);
  ctx.fillRect(sx + 4, sy + 1, 8, 11);

  ctx.fillStyle = '#15803d';
  ctx.fillRect(sx + 3, sy + 3, 10, 7);
  ctx.fillRect(sx + 5, sy + 2, 6, 8);

  ctx.fillStyle = '#22c55e';
  ctx.fillRect(sx + 4, sy + 3, 5, 3);
  ctx.fillRect(sx + 7, sy + 2, 3, 2);
}

function drawHouseTile(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  size: number,
): void {
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(sx, sy, size, 8);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(sx + 1, sy + 1, size - 2, 6);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(sx + 1, sy + 2, size - 2, 2);
  ctx.fillRect(sx + 1, sy + 5, size - 2, 1);

  ctx.fillStyle = '#78350f';
  ctx.fillRect(sx, sy + 8, size, 8);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(sx + 1, sy + 9, size - 2, 6);

  ctx.fillStyle = '#451a03';
  ctx.fillRect(sx + 2, sy + 10, 4, 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(sx + 3, sy + 11, 2, 2);

  ctx.fillStyle = '#78350f';
  ctx.fillRect(sx + 9, sy + 10, 5, 6);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(sx + 10, sy + 11, 3, 5);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(sx + 12, sy + 13, 1, 1);
}

function drawPortalTile(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  col: number,
  row: number,
  size: number,
  elapsedSeconds: number,
): void {
  drawPathTile(ctx, sx, sy, col, row, size);

  const pulse = Math.floor(elapsedSeconds * 3) % 2 === 0;
  ctx.fillStyle = pulse ? '#9333ea' : '#7e22ce';
  ctx.fillRect(sx + 2, sy + 2, size - 4, size - 4);

  ctx.fillStyle = pulse ? '#e879f9' : '#c084fc';
  ctx.fillRect(sx + 4, sy + 4, size - 8, size - 8);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(sx + 7, sy + 7, 2, 2);
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: TileType,
  sx: number,
  sy: number,
  col: number,
  row: number,
  size: number,
  elapsedSeconds: number,
): void {
  switch (tile) {
    case 'grass':
      drawGrassTile(ctx, sx, sy, col, row, size);
      break;
    case 'path':
      drawPathTile(ctx, sx, sy, col, row, size);
      break;
    case 'water':
      drawWaterTile(ctx, sx, sy, col, row, size, elapsedSeconds);
      break;
    case 'tree':
      drawTreeTile(ctx, sx, sy, col, row, size);
      break;
    case 'house':
      drawHouseTile(ctx, sx, sy, size);
      break;
    case 'portal':
      drawPortalTile(ctx, sx, sy, col, row, size, elapsedSeconds);
      break;
  }
}

function drawNpcPlaceholder(
  ctx: CanvasRenderingContext2D,
  npc: NpcEntity,
  sx: number,
  sy: number,
  isHighlighted: boolean,
  elapsedSeconds: number,
): void {
  // Bayangan kaki
  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.fillRect(sx + 3, sy + 13, 10, 2);

  const palette = NPC_PALETTES[npc.spriteStyle];
  const idleBob = Math.floor(elapsedSeconds * 1.5 + npc.position.x) % 2;
  drawPixelSprite(ctx, NPC_SPRITE_16X16, palette, sx, sy, idleBob - 1);

  // Indikator gelembung interaksi '!' saat pemain berada di dekat NPC
  if (isHighlighted) {
    const bubbleY = sy - 9 + (Math.floor(elapsedSeconds * 4) % 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(sx + 4, bubbleY, 8, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(sx + 5, bubbleY + 1, 6, 6);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(sx + 7, bubbleY + 2, 2, 2);
    ctx.fillRect(sx + 7, bubbleY + 5, 2, 1);
  }
}

function drawPlayerPlaceholder(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  facing: Direction,
  isMoving: boolean,
  elapsedSeconds: number,
): void {
  const sprite = PLAYER_SPRITES[facing];

  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.fillRect(sx + 3, sy + 13, 10, 2);

  const bob = isMoving
    ? -(Math.floor(elapsedSeconds * 14) % 2)
    : Math.floor(elapsedSeconds * 2) % 2;

  drawPixelSprite(ctx, sprite, PLAYER_PALETTE, sx, sy, bob - 1);
}

/**
 * Renderer Tilemap 2D Pixel Art.
 * Selalu memastikan `ctx.imageSmoothingEnabled = false`.
 */
export class TilemapRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    map: GameMap,
    camera: Camera,
    player: PlayerRenderState,
    elapsedSeconds: number,
    interactableNpcId: string | null = null,
    defeatedEncounterIds: readonly string[] = [],
  ): void {
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = '#0b0d17';
    ctx.fillRect(0, 0, camera.viewportWidth, camera.viewportHeight);

    const bounds = camera.getVisibleTileBounds(
      map.tileSize,
      map.width,
      map.height,
    );

    for (let row = bounds.startRow; row <= bounds.endRow; row++) {
      const tileRow = map.tiles[row];
      if (!tileRow) continue;
      for (let col = bounds.startCol; col <= bounds.endCol; col++) {
        const tile = tileRow[col];
        if (!tile) continue;

        const screen = camera.worldToScreen(
          col * map.tileSize,
          row * map.tileSize,
        );
        drawTile(
          ctx,
          tile,
          screen.x,
          screen.y,
          col,
          row,
          map.tileSize,
          elapsedSeconds,
        );
      }
    }

    // Gambar monster encounter yang masih aktif di peta
    for (const encounter of map.encounters) {
      if (defeatedEncounterIds.includes(encounter.id)) continue;
      const encScreen = camera.worldToScreen(
        encounter.position.x * map.tileSize,
        encounter.position.y * map.tileSize,
      );
      drawEncounterPlaceholder(
        ctx,
        encounter,
        encScreen.x,
        encScreen.y,
        elapsedSeconds,
      );
    }

    // Urutkan NPC dan pemain berdasarkan posisi Y agar tumpang tindih terlihat natural
    const npcsBehind: NpcEntity[] = [];
    const npcsInFront: NpcEntity[] = [];

    for (const npc of map.npcs) {
      if (npc.position.y * map.tileSize <= player.worldY) {
        npcsBehind.push(npc);
      } else {
        npcsInFront.push(npc);
      }
    }

    for (const npc of npcsBehind) {
      const npcScreen = camera.worldToScreen(
        npc.position.x * map.tileSize,
        npc.position.y * map.tileSize,
      );
      drawNpcPlaceholder(
        ctx,
        npc,
        npcScreen.x,
        npcScreen.y,
        interactableNpcId === npc.id,
        elapsedSeconds,
      );
    }

    const playerScreen = camera.worldToScreen(player.worldX, player.worldY);
    drawPlayerPlaceholder(
      ctx,
      playerScreen.x,
      playerScreen.y,
      player.facing,
      player.isMoving,
      elapsedSeconds,
    );

    for (const npc of npcsInFront) {
      const npcScreen = camera.worldToScreen(
        npc.position.x * map.tileSize,
        npc.position.y * map.tileSize,
      );
      drawNpcPlaceholder(
        ctx,
        npc,
        npcScreen.x,
        npcScreen.y,
        interactableNpcId === npc.id,
        elapsedSeconds,
      );
    }
  }
}
