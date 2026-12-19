export interface VisibleTileBounds {
  startCol: number;
  endCol: number;
  startRow: number;
  endRow: number;
}

export interface ScreenPoint {
  x: number;
  y: number;
}

/**
 * Kamera 2D berbasis piksel bulat (integer) agar rendering pixel art tetap tajam tanpa blur.
 */
export class Camera {
  public x = 0;
  public y = 0;
  public readonly viewportWidth: number;
  public readonly viewportHeight: number;

  constructor(viewportWidth: number, viewportHeight: number) {
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
  }

  /**
   * Memusatkan kamera ke koordinat dunia target (piksel), lalu melakukan clamp ke batas peta.
   */
  public follow(
    targetWorldX: number,
    targetWorldY: number,
    mapPixelWidth: number,
    mapPixelHeight: number,
  ): void {
    const desiredX = targetWorldX - this.viewportWidth / 2;
    const desiredY = targetWorldY - this.viewportHeight / 2;

    if (mapPixelWidth <= this.viewportWidth) {
      this.x = Math.floor((mapPixelWidth - this.viewportWidth) / 2);
    } else {
      const maxX = mapPixelWidth - this.viewportWidth;
      this.x = Math.floor(Math.max(0, Math.min(desiredX, maxX)));
    }

    if (mapPixelHeight <= this.viewportHeight) {
      this.y = Math.floor((mapPixelHeight - this.viewportHeight) / 2);
    } else {
      const maxY = mapPixelHeight - this.viewportHeight;
      this.y = Math.floor(Math.max(0, Math.min(desiredY, maxY)));
    }
  }

  public worldToScreen(worldX: number, worldY: number): ScreenPoint {
    return {
      x: Math.floor(worldX - this.x),
      y: Math.floor(worldY - this.y),
    };
  }

  public getVisibleTileBounds(
    tileSize: number,
    mapWidth: number,
    mapHeight: number,
  ): VisibleTileBounds {
    const startCol = Math.max(0, Math.floor(this.x / tileSize));
    const endCol = Math.min(
      mapWidth - 1,
      Math.ceil((this.x + this.viewportWidth) / tileSize),
    );
    const startRow = Math.max(0, Math.floor(this.y / tileSize));
    const endRow = Math.min(
      mapHeight - 1,
      Math.ceil((this.y + this.viewportHeight) / tileSize),
    );

    return { startCol, endCol, startRow, endRow };
  }
}
