import type { GameMap, TilePosition, TileType } from '../types/map';
import type { Camera } from './Camera';

export const EXPLORATION_VIEWPORT_WIDTH = 320;
export const EXPLORATION_VIEWPORT_HEIGHT = 180;

const PLAYER_SPRITE_16X16: readonly string[] = [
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
];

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

function drawGrassTile(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  col: number,
  row: number,
  size: number,
): void {
  // Base rumput hijau cerah 16-bit
  ctx.fillStyle = (col + row) % 2 === 0 ? '#2f8f46' : '#2b8541';
  ctx.fillRect(sx, sy, size, size);

  // Helai rumput kecil deterministik
  const hash = (col * 31 + row * 17) % 11;
  ctx.fillStyle = '#43aa58';
  ctx.fillRect(sx + 2 + (hash % 4), sy + 3, 1, 2);
  ctx.fillRect(sx + 10 - (hash % 3), sy + 10, 1, 2);

  ctx.fillStyle = '#1f6b33';
  ctx.fillRect(sx + 6, sy + 12, 2, 1);

  // Sesekali bunga liar kecil agar peta terasa hidup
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
  // Base jalan tanah/batu hangat
  ctx.fillStyle = '#c49a6c';
  ctx.fillRect(sx, sy, size, size);

  // Tekstur batu & kerikil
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
  // Base air biru dalam
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(sx, sy, size, size);

  // Lapisan air lebih terang
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(sx + 1, sy + 1, size - 2, size - 2);

  // Riak air beranimasi lembut (integer pixel)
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
  // Alas rumput di bawah pohon
  drawGrassTile(ctx, sx, sy, col, row, size);

  // Bayangan pohon
  ctx.fillStyle = '#14532d';
  ctx.fillRect(sx + 3, sy + 13, 10, 2);

  // Batang kayu
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(sx + 6, sy + 10, 4, 5);
  ctx.fillStyle = '#7c4d2b';
  ctx.fillRect(sx + 7, sy + 10, 1, 4);

  // Tajuk daun berlapis (outline gelap -> hijau tua -> hijau terang)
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
  // Atap genteng merah RPG klasik (bagian atas)
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(sx, sy, size, 8);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(sx + 1, sy + 1, size - 2, 6);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(sx + 1, sy + 2, size - 2, 2);
  ctx.fillRect(sx + 1, sy + 5, size - 2, 1);

  // Dinding rumah krem + rangka kayu (bagian bawah)
  ctx.fillStyle = '#78350f';
  ctx.fillRect(sx, sy + 8, size, 8);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(sx + 1, sy + 9, size - 2, 6);

  // Jendela biru terang + pintu kayu kecil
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
  // Alas jalan
  drawPathTile(ctx, sx, sy, col, row, size);

  // Efek portal ungu Chaos yang berkedip halus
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

function drawPlayerPlaceholder(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  elapsedSeconds: number,
): void {
  // Bayangan kaki
  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.fillRect(sx + 3, sy + 13, 10, 2);

  // Idle bob 1px
  const bob = Math.floor(elapsedSeconds * 2) % 2;

  for (let row = 0; row < PLAYER_SPRITE_16X16.length; row++) {
    const line = PLAYER_SPRITE_16X16[row];
    if (!line) continue;
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (!ch || ch === '.') continue;
      const color = PLAYER_PALETTE[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(sx + col, sy + row + bob - 1, 1, 1);
    }
  }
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
    playerTile: TilePosition,
    elapsedSeconds: number,
  ): void {
    ctx.imageSmoothingEnabled = false;

    // Bersihkan latar belakang
    ctx.fillStyle = '#0b0d17';
    ctx.fillRect(0, 0, camera.viewportWidth, camera.viewportHeight);

    const bounds = camera.getVisibleTileBounds(
      map.tileSize,
      map.width,
      map.height,
    );

    // Gambar hanya tile yang terlihat di viewport kamera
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

    // Gambar sprite protagonis di posisi tile aktif
    const playerScreen = camera.worldToScreen(
      playerTile.x * map.tileSize,
      playerTile.y * map.tileSize,
    );
    drawPlayerPlaceholder(ctx, playerScreen.x, playerScreen.y, elapsedSeconds);
  }
}
