import { useEffect, useRef, useState } from 'react';
import {
  PIXEL_CANVAS_HEIGHT,
  PIXEL_CANVAS_WIDTH,
  renderTitlePlaceholder,
} from '../renderer/PixelCanvasRenderer';

export function TitleScreen() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    let animationFrameId = 0;
    const startTime = performance.now();

    const loop = (now: number) => {
      const elapsedSeconds = (now - startTime) / 1000;
      renderTitlePlaceholder(ctx, elapsedSeconds);
      animationFrameId = window.requestAnimationFrame(loop);
    };

    animationFrameId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, []);

  const handleNewGame = () => {
    setNotice(
      'Pondasi Fase 0 siap! Eksplorasi peta 2D dan pergerakan karakter akan diimplementasikan di Fase 1.',
    );
  };

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-[#0b0d17] text-slate-100">
      <div className="w-full max-w-2xl flex flex-col items-center gap-6">
        {/* Title Banner */}
        <header className="text-center space-y-2">
          <p className="font-pixel text-[10px] sm:text-xs tracking-[0.2em] text-fuchsia-400 uppercase">
            Offline 2D Turn-Based Isekai RPG
          </p>
          <h1 className="font-pixel text-2xl sm:text-4xl text-amber-300 drop-shadow-[0_4px_0_#4c1d95]">
            CHAOS CREATOR
          </h1>
        </header>

        {/* Pixel Art Canvas Viewport (160x90 scaled 4x -> crisp pixel rendering) */}
        <section
          aria-label="Preview Pixel Art Chaos Creator"
          className="rpg-window p-2 sm:p-3 w-full flex flex-col items-center gap-2"
        >
          <canvas
            ref={canvasRef}
            width={PIXEL_CANVAS_WIDTH}
            height={PIXEL_CANVAS_HEIGHT}
            className="pixel-canvas w-full aspect-[16/9] bg-slate-950 border-2 border-slate-700"
          />
          <div className="w-full flex items-center justify-between px-1 text-base sm:text-lg text-slate-400">
            <span>Canvas: {PIXEL_CANVAS_WIDTH}x{PIXEL_CANVAS_HEIGHT}px (Crisp Scale)</span>
            <span className="text-emerald-400">imageSmoothingEnabled = false</span>
          </div>
        </section>

        {/* Menu Actions */}
        <section className="rpg-window w-full max-w-sm p-4 sm:p-5 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={handleNewGame}
            className="w-full py-3 px-4 font-pixel text-xs sm:text-sm bg-violet-600 hover:bg-violet-500 active:translate-y-0.5 text-white border-2 border-violet-300 shadow-[0_4px_0_#2e1065] cursor-pointer transition-colors"
          >
            &gt; New Game
          </button>

          <button
            type="button"
            disabled
            className="w-full py-2.5 px-4 font-pixel text-[10px] sm:text-xs bg-slate-800/70 text-slate-500 border-2 border-slate-700 cursor-not-allowed"
          >
            Continue (Tersedia di Fase 5)
          </button>

          {notice && (
            <p
              role="status"
              className="mt-1 text-center text-lg leading-snug text-amber-200 bg-slate-900/90 border border-amber-400/50 px-3 py-2 w-full"
            >
              {notice}
            </p>
          )}
        </section>

        <footer className="text-center text-base sm:text-lg text-slate-500">
          Fase 0: Pondasi Proyek &amp; Setup Pixel Art &bull; 100% Offline
        </footer>
      </div>
    </main>
  );
}
