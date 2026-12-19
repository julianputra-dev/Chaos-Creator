import { useEffect } from 'react';
import { getQuestDefinition } from '../data/story/chapter1Quests';
import { useGameStore } from '../stores/useGameStore';

export function QuestTrackerHUD() {
  const activeQuests = useGameStore((state) => state.story.activeQuests);
  const completedCount = useGameStore(
    (state) => state.story.completedQuestIds.length,
  );
  const questNotification = useGameStore((state) => state.questNotification);
  const clearQuestNotification = useGameStore(
    (state) => state.clearQuestNotification,
  );

  useEffect(() => {
    if (!questNotification) return;
    const timer = window.setTimeout(() => {
      clearQuestNotification();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [questNotification, clearQuestNotification]);

  const primaryQuest = activeQuests[0] ?? null;
  const questDef = primaryQuest
    ? getQuestDefinition(primaryQuest.questId)
    : null;

  return (
    <aside
      aria-label="Quest Tracker"
      className="pointer-events-none absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex flex-col items-end gap-2 max-w-[16rem] sm:max-w-[18.5rem]"
    >
      <div className="bg-[#0f1326]/90 border-2 border-slate-300 shadow-[0_4px_0_#05070f] px-3 py-2 w-full">
        <div className="flex items-center justify-between gap-2 border-b border-slate-600/80 pb-1 mb-1.5">
          <span className="font-pixel text-[9px] text-amber-300 tracking-wide">
            ★ MAIN QUEST
          </span>
          <span className="text-sm text-slate-400 leading-none">
            Selesai: {completedCount}
          </span>
        </div>

        {questDef && primaryQuest ? (
          <div className="space-y-1.5">
            <p className="text-base sm:text-lg font-bold text-slate-100 leading-tight">
              {questDef.title}
            </p>
            <ul className="space-y-1">
              {questDef.objectives.map((obj) => {
                const current = primaryQuest.objectiveProgress[obj.id] ?? 0;
                const done = current >= obj.requiredCount;
                return (
                  <li
                    key={obj.id}
                    className={`flex items-start justify-between gap-2 text-sm sm:text-base leading-tight ${
                      done ? 'text-emerald-300 line-through' : 'text-slate-200'
                    }`}
                  >
                    <span className="flex items-start gap-1">
                      <span className="shrink-0">{done ? '[✓]' : '[ ]'}</span>
                      <span>{obj.description}</span>
                    </span>
                    <span className="shrink-0 font-mono text-amber-200">
                      {current}/{obj.requiredCount}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <p className="text-base text-emerald-300 leading-tight">
            Semua quest aktif selesai!
          </p>
        )}
      </div>

      {questNotification && (
        <div
          role="status"
          className="bg-violet-950/95 border-2 border-amber-300 shadow-[0_4px_0_#05070f] px-3 py-1.5 text-base text-amber-200 leading-tight w-full"
        >
          ✦ {questNotification}
        </div>
      )}
    </aside>
  );
}
