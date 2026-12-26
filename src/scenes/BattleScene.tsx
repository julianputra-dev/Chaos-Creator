import { useEffect, useRef } from 'react';
import { BattleHUD } from '../components/BattleHUD';
import {
  BATTLE_CANVAS_HEIGHT,
  BATTLE_CANVAS_WIDTH,
  renderBattleArena,
} from '../renderer/BattleRenderer';
import {
  ENEMY_TURN_DELAY_MS,
  useBattleStore,
} from '../stores/useBattleStore';
import { useGameStore } from '../stores/useGameStore';

export function BattleScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const battle = useBattleStore((state) => state.battle);
  const activeEncounterId = useBattleStore((state) => state.activeEncounterId);
  const runEnemyTurn = useBattleStore((state) => state.runEnemyTurn);

  const finishBattleVictory = useGameStore(
    (state) => state.finishBattleVictory,
  );
  const finishBattleFlee = useGameStore((state) => state.finishBattleFlee);
  const finishBattleDefeat = useGameStore((state) => state.finishBattleDefeat);

  // Jeda 600ms untuk giliran AI musuh agar combat log nyaman dibaca (tempo santai)
  useEffect(() => {
    if (!battle) return;
    if (battle.phase !== 'AWAITING_ACTION') return;
    if (!battle.activeUnitId || battle.activeUnitId === battle.player.id) {
      return;
    }

    const timer = window.setTimeout(() => {
      runEnemyTurn();
    }, ENEMY_TURN_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [battle, runEnemyTurn]);

  // Loop render Canvas 2D Pixel Art untuk arena pertarungan
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    let animationFrameId = 0;
    const startTime = performance.now();

    const loop = (now: number) => {
      const state = useBattleStore.getState();
      if (state.battle) {
        const elapsedSeconds = (now - startTime) / 1000;
        renderBattleArena(
          ctx,
          state.battle,
          state.selectedTargetId,
          elapsedSeconds,
        );
      }
      animationFrameId = window.requestAnimationFrame(loop);
    };

    animationFrameId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, []);

  if (!battle) {
    return null;
  }

  const getUnitName = (unitId: string): string => {
    if (unitId === battle.player.id) return battle.player.name;
    return battle.enemies.find((e) => e.id === unitId)?.name ?? unitId;
  };

  const activeUnitName = battle.activeUnitId
    ? getUnitName(battle.activeUnitId)
    : null;

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-[#0b0d17] text-slate-100">
      <div className="w-full max-w-5xl flex flex-col gap-3">
        {/* Header Turn Order & Indikator Giliran Aktif */}
        <header className="rpg-window px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="font-pixel text-xs sm:text-sm text-amber-300">
              PERTARUNGAN — RONDE {battle.turnNumber}
            </span>
            {activeUnitName && (
              <span className="px-2 py-0.5 text-base bg-violet-900/80 border border-violet-400 text-violet-100">
                Giliran Aktif: <strong>{activeUnitName}</strong>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-sm">
            <span className="text-slate-400 mr-1">Urutan (SPD):</span>
            {battle.turnOrder.map((unitId) => {
              const isCurrent = battle.activeUnitId === unitId;
              const isAlive =
                unitId === battle.player.id
                  ? battle.player.alive
                  : battle.enemies.some((e) => e.id === unitId && e.alive);
              if (!isAlive) return null;

              return (
                <span
                  key={unitId}
                  className={`px-2 py-0.5 border ${
                    isCurrent
                      ? 'bg-amber-400/20 border-amber-300 text-amber-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  {getUnitName(unitId)}
                </span>
              );
            })}
          </div>
        </header>

        {/* Canvas Arena Pixel Art */}
        <section
          aria-label="Arena Pertarungan"
          className="rpg-window p-2 sm:p-3 relative"
        >
          <canvas
            ref={canvasRef}
            width={BATTLE_CANVAS_WIDTH}
            height={BATTLE_CANVAS_HEIGHT}
            className="pixel-canvas block w-full aspect-[15/7] bg-slate-950 border-2 border-slate-700"
          />

          {/* Overlay Hasil Pertarungan (VICTORY / FLED / DEFEAT) */}
          {(battle.phase === 'VICTORY' ||
            battle.phase === 'FLED' ||
            battle.phase === 'DEFEAT') && (
            <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center p-4">
              <div className="rpg-window max-w-md w-full p-5 text-center space-y-3">
                {battle.phase === 'VICTORY' && (
                  <>
                    <h2 className="font-pixel text-lg text-amber-300">
                      ★ VICTORY! ★
                    </h2>
                    <p className="text-xl text-slate-200">
                      Seluruh musuh berhasil dikalahkan!
                    </p>
                    {battle.rewards && (
                      <div className="bg-slate-900/90 border border-slate-700 px-3 py-2 text-lg flex justify-center gap-6">
                        <span className="text-emerald-300">
                          +{battle.rewards.exp} EXP
                        </span>
                        <span className="text-amber-300">
                          +{battle.rewards.gold} Gold
                        </span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (battle.rewards) {
                          finishBattleVictory(
                            battle.rewards,
                            battle.player.stats,
                            battle.player.chaosGauge,
                            activeEncounterId,
                          );
                        }
                      }}
                      className="w-full py-2.5 px-4 font-pixel text-xs bg-emerald-600 hover:bg-emerald-500 text-white border-2 border-emerald-300 cursor-pointer"
                    >
                      Kembali ke Peta
                    </button>
                  </>
                )}

                {battle.phase === 'FLED' && (
                  <>
                    <h2 className="font-pixel text-base text-sky-300">
                      BERHASIL KABUR
                    </h2>
                    <p className="text-xl text-slate-200">
                      Kamu mundur dengan aman dari pertarungan.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        finishBattleFlee(
                          battle.player.stats,
                          battle.player.chaosGauge,
                        )
                      }
                      className="w-full py-2.5 px-4 font-pixel text-xs bg-sky-700 hover:bg-sky-600 text-white border-2 border-sky-300 cursor-pointer"
                    >
                      Kembali ke Peta
                    </button>
                  </>
                )}

                {battle.phase === 'DEFEAT' && (
                  <>
                    <h2 className="font-pixel text-lg text-rose-400">
                      DEFEAT...
                    </h2>
                    <p className="text-xl text-slate-200">
                      HP {battle.player.name} telah habis.
                    </p>
                    <button
                      type="button"
                      onClick={finishBattleDefeat}
                      className="w-full py-2.5 px-4 font-pixel text-xs bg-rose-700 hover:bg-rose-600 text-white border-2 border-rose-300 cursor-pointer"
                    >
                      Lanjut ke Game Over
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Battle HUD (Status, Target, Menu Aksi, Combat Log) */}
        <BattleHUD battle={battle} />
      </div>
    </main>
  );
}
