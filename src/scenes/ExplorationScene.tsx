import { useEffect, useRef } from 'react';
import { getMapById } from '../data/maps';
import { Camera } from '../renderer/Camera';
import {
  EXPLORATION_VIEWPORT_HEIGHT,
  EXPLORATION_VIEWPORT_WIDTH,
  TilemapRenderer,
} from '../renderer/TilemapRenderer';
import { useGameStore } from '../stores/useGameStore';

export function ExplorationScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentMapId = useGameStore((state) => state.currentMapId);
  const playerPosition = useGameStore((state) => state.playerPosition);
  const setScene = useGameStore((state) => state.setScene);

  const currentMap = getMapById(currentMapId);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    const camera = new Camera(
      EXPLORATION_VIEWPORT_WIDTH,
      EXPLORATION_VIEWPORT_HEIGHT,
    );
    const renderer = new TilemapRenderer();

    let animationFrameId = 0;
    const startTime = performance.now();

    const loop = (now: number) => {
      const elapsedSeconds = (now - startTime) / 1000;
      const targetWorldX =
        playerPosition.x * currentMap.tileSize + currentMap.tileSize / 2;
      const targetWorldY =
        playerPosition.y * currentMap.tileSize + currentMap.tileSize / 2;

      camera.follow(
        targetWorldX,
        targetWorldY,
        currentMap.width * currentMap.tileSize,
        currentMap.height * currentMap.tileSize,
      );

      renderer.render(ctx, currentMap, camera, playerPosition, elapsedSeconds);
      animationFrameId = window.requestAnimationFrame(loop);
    };

    animationFrameId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [currentMap, playerPosition]);

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-[#0b0d17] text-slate-100">
      <div className="w-full max-w-4xl flex flex-col gap-4">
        {/* Top Area Info HUD */}
        <header className="rpg-window px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-pixel text-sm sm:text-base text-amber-300">
              {currentMap.name}
            </h1>
            <p className="text-lg text-slate-300 leading-tight">
              {currentMap.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-lg text-slate-400">
              Pos: ({playerPosition.x}, {playerPosition.y})
            </span>
            <button
              type="button"
              onClick={() => setScene('TITLE_SCREEN')}
              className="px-3 py-1.5 font-pixel text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-100 border-2 border-slate-500 cursor-pointer transition-colors"
            >
              Title Screen
            </button>
          </div>
        </header>

        {/* Pixel Art Tilemap Canvas */}
        <section
          aria-label={`Peta ${currentMap.name}`}
          className="rpg-window p-2 sm:p-3 flex flex-col gap-2"
        >
          <canvas
            ref={canvasRef}
            width={EXPLORATION_VIEWPORT_WIDTH}
            height={EXPLORATION_VIEWPORT_HEIGHT}
            className="pixel-canvas w-full aspect-[16/9] bg-slate-950 border-2 border-slate-700"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-base sm:text-lg text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 bg-[#2f8f46] border border-slate-500" />
                Rumput
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 bg-[#c49a6c] border border-slate-500" />
                Jalan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 bg-[#2563eb] border border-slate-500" />
                Air
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 bg-[#15803d] border border-slate-500" />
                Pohon
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 bg-[#dc2626] border border-slate-500" />
                Rumah
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 bg-[#a855f7] border border-slate-500" />
                Portal
              </span>
            </div>
            <span className="text-emerald-400">
              {EXPLORATION_VIEWPORT_WIDTH}x{EXPLORATION_VIEWPORT_HEIGHT}px •
              Crisp Pixel
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
