export const PIXEL_CANVAS_WIDTH = 160;
export const PIXEL_CANVAS_HEIGHT = 90;

const HERO_SPRITE_16X16: readonly string[] = [
  '......1111......',
  '.....122221.....',
  '....12222221....',
  '....12333321....',
  '....13433431....',
  '.....333333.....',
  '....55566555....',
  '...5566776655...',
  '...5.667766.58..',
  '.....666666..88.',
  '.....996699...8.',
  '.....99..99.....',
  '.....99..99.....',
  '....111..111....',
  '................',
  '................',
];

const HERO_PALETTE: Record<string, string> = {
  '1': '#1e1b4b', // hair outline / boots
  '2': '#38bdf8', // anime hair blue
  '3': '#fde68a', // skin
  '4': '#0f172a', // eyes
  '5': '#c026d3', // chaos scarf / cape
  '6': '#334155', // tunic
  '7': '#a855f7', // chaos emblem
  '8': '#f472b6', // chaos blade glow
  '9': '#1e293b', // pants
};

const CRYSTAL_SPRITE_9X13: readonly string[] = [
  '....1....',
  '...121...',
  '..12321..',
  '.1234321.',
  '123444321',
  '123454321',
  '123444321',
  '.1234321.',
  '..12321..',
  '...121...',
  '....1....',
];

const CRYSTAL_PALETTE: Record<string, string> = {
  '1': '#581c87',
  '2': '#9333ea',
  '3': '#c084fc',
  '4': '#f0abfc',
  '5': '#ffffff',
};

const STARS: ReadonlyArray<{ x: number; y: number; phase: number }> = [
  { x: 14, y: 12, phase: 0 },
  { x: 32, y: 20, phase: 1.4 },
  { x: 52, y: 9, phase: 2.3 },
  { x: 74, y: 16, phase: 0.7 },
  { x: 98, y: 11, phase: 3.1 },
  { x: 122, y: 22, phase: 1.9 },
  { x: 144, y: 10, phase: 2.8 },
  { x: 24, y: 34, phase: 0.5 },
  { x: 136, y: 32, phase: 2.1 },
];

function drawPixelMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: readonly string[],
  palette: Record<string, string>,
  offsetX: number,
  offsetY: number,
): void {
  const startX = Math.floor(offsetX);
  const startY = Math.floor(offsetY);

  for (let row = 0; row < matrix.length; row++) {
    const line = matrix[row];
    if (!line) continue;
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (!ch || ch === '.') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(startX + col, startY + row, 1, 1);
    }
  }
}

/**
 * Renders the Phase 0 pixel-art placeholder scene for the Title Screen.
 * Always enforces `ctx.imageSmoothingEnabled = false` for crisp pixel art.
 */
export function renderTitlePlaceholder(
  ctx: CanvasRenderingContext2D,
  elapsedSeconds: number,
): void {
  ctx.imageSmoothingEnabled = false;

  // 1. Night Isekai Sky (banded pixel gradient)
  const skyBands = ['#090b1a', '#111633', '#1a1d47', '#261e56', '#33205e'];
  const bandHeight = Math.ceil(64 / skyBands.length);
  for (let i = 0; i < skyBands.length; i++) {
    const color = skyBands[i];
    if (!color) continue;
    ctx.fillStyle = color;
    ctx.fillRect(0, i * bandHeight, PIXEL_CANVAS_WIDTH, bandHeight);
  }

  // 2. Twinkling pixel stars
  for (const star of STARS) {
    const blink = Math.sin(elapsedSeconds * 2.5 + star.phase);
    ctx.fillStyle = blink > 0.2 ? '#fef08a' : '#94a3b8';
    ctx.fillRect(star.x, star.y, 1, 1);
  }

  // 3. Pixel moon
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(128, 12, 10, 10);
  ctx.fillStyle = '#090b1a';
  ctx.fillRect(128, 12, 2, 2);
  ctx.fillRect(136, 12, 2, 2);
  ctx.fillRect(128, 20, 2, 2);
  ctx.fillRect(136, 20, 2, 2);

  // 4. Distant pixel mountains
  ctx.fillStyle = '#1e1b4b';
  for (let x = 0; x < PIXEL_CANVAS_WIDTH; x++) {
    const h =
      Math.floor(Math.abs(((x + 10) % 48) - 24) * 0.45) +
      Math.floor(Math.abs(((x + 25) % 32) - 16) * 0.3);
    ctx.fillRect(x, 62 - h, 1, h + 4);
  }

  // 5. Grass & stone cliff ground
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 66, PIXEL_CANVAS_WIDTH, 4);
  ctx.fillStyle = '#22c55e';
  for (let x = 0; x < PIXEL_CANVAS_WIDTH; x += 4) {
    ctx.fillRect(x, 66, 2, 1);
  }
  ctx.fillStyle = '#3f2e21';
  ctx.fillRect(0, 70, PIXEL_CANVAS_WIDTH, 20);
  ctx.fillStyle = '#2b1f16';
  for (let x = 2; x < PIXEL_CANVAS_WIDTH; x += 8) {
    ctx.fillRect(x, 74, 3, 2);
    ctx.fillRect(x + 4, 81, 2, 2);
  }

  // 6. Floating Chaos Crystal (bobbing on integer pixel grid)
  const crystalBob = Math.round(Math.sin(elapsedSeconds * 3) * 2);
  drawPixelMatrix(ctx, CRYSTAL_SPRITE_9X13, CRYSTAL_PALETTE, 96, 36 + crystalBob);

  // Crystal glow pixels
  if (Math.floor(elapsedSeconds * 4) % 2 === 0) {
    ctx.fillStyle = '#f0abfc';
    ctx.fillRect(94, 41 + crystalBob, 1, 1);
    ctx.fillRect(106, 43 + crystalBob, 1, 1);
    ctx.fillRect(100, 33 + crystalBob, 1, 1);
  }

  // 7. Protagonist placeholder sprite (idle breathing bob)
  const heroBob = Math.floor(elapsedSeconds * 2) % 2;
  // Ground shadow
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(54, 66, 12, 2);
  drawPixelMatrix(ctx, HERO_SPRITE_16X16, HERO_PALETTE, 52, 52 + heroBob);
}
