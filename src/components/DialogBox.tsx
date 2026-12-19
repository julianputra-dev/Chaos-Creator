import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../stores/useGameStore';
import type { PortraitId } from '../types/dialogue';

const TYPEWRITER_INTERVAL_MS = 22;

const PORTRAIT_MATRIX_16X16: readonly string[] = [
  '................',
  '....11111111....',
  '...1222222221...',
  '..122222222221..',
  '..122333333221..',
  '..123333333321..',
  '..123443344321..',
  '..123453345321..',
  '..123333333321..',
  '...1333663331...',
  '....13333331....',
  '...1777887771...',
  '..177788887771..',
  '..177778877771..',
  '.17777777777771.',
  '.11111111111111.',
];

const PORTRAIT_THEMES: Record<
  PortraitId,
  { bg: string; palette: Record<string, string> }
> = {
  protagonist: {
    bg: '#1e1b4b',
    palette: {
      '1': '#0f172a',
      '2': '#38bdf8',
      '3': '#fde68a',
      '4': '#1e293b',
      '5': '#ffffff',
      '6': '#d97706',
      '7': '#c026d3',
      '8': '#334155',
    },
  },
  guild_receptionist: {
    bg: '#064e3b',
    palette: {
      '1': '#4c0519',
      '2': '#f472b6',
      '3': '#fde68a',
      '4': '#047857',
      '5': '#ffffff',
      '6': '#f43f5e',
      '7': '#10b981',
      '8': '#fbbf24',
    },
  },
  village_chief: {
    bg: '#451a03',
    palette: {
      '1': '#1c1917',
      '2': '#e2e8f0',
      '3': '#fde68a',
      '4': '#1e293b',
      '5': '#ffffff',
      '6': '#e2e8f0',
      '7': '#d97706',
      '8': '#fef3c7',
    },
  },
  gate_guard: {
    bg: '#172554',
    palette: {
      '1': '#0f172a',
      '2': '#94a3b8',
      '3': '#fde68a',
      '4': '#0f172a',
      '5': '#ffffff',
      '6': '#b45309',
      '7': '#cbd5e1',
      '8': '#2563eb',
    },
  },
};

function PixelPortrait({ portraitId }: { portraitId: PortraitId }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    const theme = PORTRAIT_THEMES[portraitId];

    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, 16, 16);

    for (let row = 0; row < PORTRAIT_MATRIX_16X16.length; row++) {
      const line = PORTRAIT_MATRIX_16X16[row];
      if (!line) continue;
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (!ch || ch === '.') continue;
        const color = theme.palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(col, row, 1, 1);
      }
    }
  }, [portraitId]);

  return (
    <canvas
      ref={canvasRef}
      width={16}
      height={16}
      aria-label={`Portrait ${portraitId}`}
      className="pixel-canvas w-20 h-20 sm:w-24 sm:h-24 shrink-0 border-2 border-slate-300 bg-slate-900"
    />
  );
}

export function DialogBox() {
  const activeDialogue = useGameStore((state) => state.activeDialogue);
  const dialogueLineIndex = useGameStore((state) => state.dialogueLineIndex);
  const advanceDialogue = useGameStore((state) => state.advanceDialogue);

  const currentLine = activeDialogue?.lines[dialogueLineIndex] ?? null;
  const fullText = currentLine?.text ?? '';

  const [visibleCount, setVisibleCount] = useState(0);

  // Reset efek ketik setiap kali berpindah ke baris dialog baru
  useEffect(() => {
    setVisibleCount(0);
  }, [activeDialogue?.id, dialogueLineIndex]);

  // Efek teks mengetik bertahap
  useEffect(() => {
    if (!currentLine) return;
    if (visibleCount >= fullText.length) return;

    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(fullText.length, prev + 1));
    }, TYPEWRITER_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [currentLine, fullText.length, visibleCount]);

  const isFinishedTyping = visibleCount >= fullText.length;

  const handleConfirm = useCallback(() => {
    if (!currentLine) return;
    if (!isFinishedTyping) {
      setVisibleCount(fullText.length);
    } else {
      advanceDialogue();
    }
  }, [advanceDialogue, currentLine, fullText.length, isFinishedTyping]);

  useEffect(() => {
    if (!currentLine) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        event.stopPropagation();
        handleConfirm();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentLine, handleConfirm]);

  if (!activeDialogue || !currentLine) {
    return null;
  }

  const totalLines = activeDialogue.lines.length;
  const isLastLine = dialogueLineIndex === totalLines - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Dialog ${currentLine.speakerName}`}
      className="fixed inset-x-0 bottom-4 sm:bottom-6 z-30 flex justify-center px-4 pointer-events-none"
    >
      <div
        onClick={handleConfirm}
        className="rpg-window pointer-events-auto w-full max-w-3xl p-3 sm:p-4 flex items-start gap-3 sm:gap-4 cursor-pointer select-none"
      >
        <PixelPortrait portraitId={currentLine.portraitId} />

        <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[5.5rem] sm:min-h-[6rem]">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="font-pixel text-xs sm:text-sm text-amber-300">
                  {currentLine.speakerName}
                </span>
                {currentLine.speakerTitle && (
                  <span className="text-sm sm:text-base px-1.5 py-0.5 bg-violet-900/70 border border-violet-400/50 text-violet-200 leading-none">
                    {currentLine.speakerTitle}
                  </span>
                )}
              </div>
              <span className="text-sm text-slate-400">
                {dialogueLineIndex + 1}/{totalLines}
              </span>
            </div>

            <p className="text-xl sm:text-2xl leading-snug text-slate-100">
              {fullText.slice(0, visibleCount)}
            </p>
          </div>

          <div className="mt-2 flex items-center justify-end gap-2 text-sm sm:text-base text-amber-200">
            <span>
              {!isFinishedTyping
                ? 'Tekan Space / Enter untuk percepat'
                : isLastLine
                  ? 'Tekan Space / Enter untuk tutup'
                  : 'Tekan Space / Enter untuk lanjut'}
            </span>
            {isFinishedTyping && (
              <span className="font-pixel text-[10px] animate-bounce text-amber-300">
                ▼
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
