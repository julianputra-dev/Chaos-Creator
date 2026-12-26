import { useGameStore } from '../stores/useGameStore';

export function GameOverScene() {
  const retryFromGameOver = useGameStore((state) => state.retryFromGameOver);
  const setScene = useGameStore((state) => state.setScene);

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-[#09070f] text-slate-100">
      <div className="rpg-window max-w-md w-full p-6 sm:p-8 text-center space-y-5">
        <p className="font-pixel text-[10px] tracking-[0.2em] text-rose-400 uppercase">
          Chaos Creator
        </p>
        <h1 className="font-pixel text-2xl sm:text-3xl text-rose-500 drop-shadow-[0_4px_0_#4c0519]">
          GAME OVER
        </h1>
        <p className="text-xl text-slate-300 leading-snug">
          Kekuatanmu habis di tengah perjalanan. Jangan khawatir—kamu bisa
          bangkit kembali di Desa Awal dengan HP &amp; MP penuh.
        </p>

        <div className="flex flex-col gap-3 pt-2">
          <button
            type="button"
            onClick={retryFromGameOver}
            className="w-full py-3 px-4 font-pixel text-xs bg-violet-600 hover:bg-violet-500 text-white border-2 border-violet-300 cursor-pointer transition-colors"
          >
            &gt; Bangkit di Desa Awal
          </button>
          <button
            type="button"
            onClick={() => setScene('TITLE_SCREEN')}
            className="w-full py-2.5 px-4 font-pixel text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 border-2 border-slate-600 cursor-pointer transition-colors"
          >
            Kembali ke Title Screen
          </button>
        </div>
      </div>
    </main>
  );
}
