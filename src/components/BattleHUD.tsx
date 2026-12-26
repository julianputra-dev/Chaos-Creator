import { useEffect, useRef, useState } from 'react';
import { SKILLS, STARTER_SKILL_IDS } from '../data/skills';
import { canUseSkill } from '../engine/combat/CombatEngine';
import { useBattleStore } from '../stores/useBattleStore';
import type { BattleState, CombatLogEntry } from '../types/combat';

interface BattleHUDProps {
  battle: BattleState;
}

function getPercent(current: number, max: number): number {
  if (max <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((current / max) * 100)));
}

function getLogColorClass(kind: CombatLogEntry['kind']): string {
  switch (kind) {
    case 'damage':
      return 'text-rose-300';
    case 'heal':
      return 'text-emerald-300';
    case 'chaos':
      return 'text-fuchsia-300 font-bold';
    case 'status':
      return 'text-sky-300';
    case 'system':
      return 'text-amber-300';
    default:
      return 'text-slate-200';
  }
}

export function BattleHUD({ battle }: BattleHUDProps) {
  const selectedTargetId = useBattleStore((state) => state.selectedTargetId);
  const selectTarget = useBattleStore((state) => state.selectTarget);
  const performPlayerAction = useBattleStore(
    (state) => state.performPlayerAction,
  );

  const [showSkills, setShowSkills] = useState(false);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  const isPlayerTurn =
    battle.phase === 'AWAITING_ACTION' &&
    battle.activeUnitId === battle.player.id;

  // Tutup submenu skill secara otomatis saat bukan giliran pemain
  useEffect(() => {
    if (!isPlayerTurn) {
      setShowSkills(false);
    }
  }, [isPlayerTurn]);

  // Auto-scroll combat log ke pesan terbaru
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [battle.log.length]);

  const { player, enemies } = battle;
  const hpPercent = getPercent(player.stats.hp, player.stats.maxHp);
  const mpPercent = getPercent(player.stats.mp, player.stats.maxMp);
  const chaosPercent = getPercent(player.chaosGauge, player.maxChaosGauge);
  const chaosReady = player.chaosGauge >= player.maxChaosGauge;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 w-full">
      {/* Panel Status Protagonis & Target Musuh */}
      <section className="rpg-window p-3 lg:col-span-5 flex flex-col gap-3">
        {/* Status Protagonis */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-pixel text-xs text-amber-300">
              {player.name}
              {player.isDefending && (
                <span className="ml-2 text-[10px] text-sky-300">[DEF]</span>
              )}
            </span>
            <span className="text-base text-slate-400">
              ATK {player.stats.atk} &bull; DEF {player.stats.def} &bull; SPD{' '}
              {player.stats.spd}
            </span>
          </div>

          {/* HP Bar */}
          <div className="space-y-0.5">
            <div className="flex justify-between text-base leading-none">
              <span className="text-emerald-300">HP</span>
              <span>
                {player.stats.hp}/{player.stats.maxHp}
              </span>
            </div>
            <div className="h-3 w-full bg-slate-900 border border-slate-600">
              <div
                className="h-full bg-emerald-500 transition-all duration-200"
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>

          {/* MP Bar */}
          <div className="space-y-0.5">
            <div className="flex justify-between text-base leading-none">
              <span className="text-sky-300">MP</span>
              <span>
                {player.stats.mp}/{player.stats.maxMp}
              </span>
            </div>
            <div className="h-3 w-full bg-slate-900 border border-slate-600">
              <div
                className="h-full bg-sky-500 transition-all duration-200"
                style={{ width: `${mpPercent}%` }}
              />
            </div>
          </div>

          {/* Chaos Gauge Bar */}
          <div className="space-y-0.5">
            <div className="flex justify-between text-base leading-none">
              <span
                className={
                  chaosReady
                    ? 'text-fuchsia-300 font-bold animate-pulse'
                    : 'text-fuchsia-400'
                }
              >
                CHAOS GAUGE {chaosReady ? '★ PENUH!' : ''}
              </span>
              <span>
                {player.chaosGauge}/{player.maxChaosGauge}
              </span>
            </div>
            <div className="h-3 w-full bg-slate-900 border border-fuchsia-500/60">
              <div
                className={`h-full transition-all duration-200 ${
                  chaosReady
                    ? 'bg-gradient-to-r from-fuchsia-500 via-amber-300 to-fuchsia-400'
                    : 'bg-fuchsia-600'
                }`}
                style={{ width: `${chaosPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Daftar Target Musuh */}
        <div className="border-t border-slate-700 pt-2 space-y-1.5">
          <p className="font-pixel text-[10px] text-slate-400">
            TARGET MUSUH (KLIK UNTUK PILIH)
          </p>
          <div className="space-y-1.5">
            {enemies.map((enemy) => {
              const isSelected = selectedTargetId === enemy.id && enemy.alive;
              const isActive =
                battle.phase === 'AWAITING_ACTION' &&
                battle.activeUnitId === enemy.id;
              const enemyHpPct = getPercent(enemy.stats.hp, enemy.stats.maxHp);

              return (
                <button
                  key={enemy.id}
                  type="button"
                  disabled={!enemy.alive}
                  onClick={() => selectTarget(enemy.id)}
                  className={`w-full text-left px-2.5 py-1.5 border-2 transition-colors ${
                    !enemy.alive
                      ? 'bg-slate-900/50 border-slate-800 text-slate-600 line-through cursor-not-allowed'
                      : isSelected
                        ? 'bg-violet-950/80 border-amber-300 text-slate-100 cursor-pointer'
                        : 'bg-slate-900/80 border-slate-700 hover:border-slate-400 text-slate-200 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between text-lg leading-tight">
                    <span>
                      {isSelected ? '▶ ' : ''}
                      {enemy.name}
                      {enemy.isDefending && enemy.alive ? ' [DEF]' : ''}
                      {isActive ? ' • Giliran' : ''}
                    </span>
                    <span className="text-base text-rose-300">
                      {enemy.alive
                        ? `HP ${enemy.stats.hp}/${enemy.stats.maxHp}`
                        : 'Kalah'}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-950 border border-slate-700 mt-1">
                    <div
                      className="h-full bg-rose-500 transition-all duration-200"
                      style={{ width: `${enemyHpPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Panel Menu Aksi Klasik */}
      <section className="rpg-window p-3 lg:col-span-4 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
          <span className="font-pixel text-[10px] text-amber-300">
            {showSkills ? 'PILIH SKILL' : 'MENU AKSI'}
          </span>
          <span className="text-base text-slate-400">
            {isPlayerTurn
              ? 'Giliranmu — Santai, tanpa timer'
              : battle.phase === 'AWAITING_ACTION'
                ? 'Giliran musuh...'
                : 'Pertarungan selesai'}
          </span>
        </div>

        {!showSkills ? (
          <div className="grid grid-cols-2 gap-2 my-auto">
            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={() => performPlayerAction('ATTACK')}
              className="py-3 px-3 font-pixel text-xs bg-rose-700 hover:bg-rose-600 disabled:opacity-40 text-white border-2 border-rose-300 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              ⚔ ATTACK
            </button>

            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={() => setShowSkills(true)}
              className={`py-3 px-3 font-pixel text-xs disabled:opacity-40 text-white border-2 cursor-pointer disabled:cursor-not-allowed transition-colors ${
                chaosReady
                  ? 'bg-fuchsia-700 hover:bg-fuchsia-600 border-amber-300'
                  : 'bg-violet-700 hover:bg-violet-600 border-violet-300'
              }`}
            >
              ✦ SKILL
            </button>

            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={() => performPlayerAction('DEFEND')}
              className="py-3 px-3 font-pixel text-xs bg-sky-800 hover:bg-sky-700 disabled:opacity-40 text-white border-2 border-sky-300 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              🛡 DEFEND
            </button>

            <button
              type="button"
              disabled={!isPlayerTurn}
              onClick={() => performPlayerAction('FLEE')}
              className="py-3 px-3 font-pixel text-xs bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-slate-100 border-2 border-slate-400 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              ↩ FLEE
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {STARTER_SKILL_IDS.map((skillId) => {
              const skill = SKILLS[skillId];
              if (!skill) return null;
              const affordable = canUseSkill(player, skill);
              return (
                <button
                  key={skill.id}
                  type="button"
                  disabled={!isPlayerTurn || !affordable}
                  onClick={() => {
                    performPlayerAction('SKILL', skill.id);
                    setShowSkills(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 border-2 transition-colors ${
                    skill.isChaosSkill
                      ? 'bg-fuchsia-950/90 hover:bg-fuchsia-900 border-fuchsia-400 text-fuchsia-100'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-500 text-slate-100'
                  } disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[10px] text-amber-200">
                      {skill.isChaosSkill ? '★ ' : ''}
                      {skill.name}
                    </span>
                    <span className="text-sm text-sky-300 shrink-0">
                      {skill.isChaosSkill
                        ? `${skill.chaosCost} Chaos`
                        : `${skill.mpCost} MP`}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 leading-tight mt-0.5">
                    {skill.description}
                  </p>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowSkills(false)}
              className="mt-1 py-1.5 px-3 font-pixel text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-500 cursor-pointer"
            >
              &larr; Kembali
            </button>
          </div>
        )}
      </section>

      {/* Panel Combat Log */}
      <section className="rpg-window p-3 lg:col-span-3 flex flex-col gap-2">
        <div className="border-b border-slate-700 pb-1.5 flex items-center justify-between">
          <span className="font-pixel text-[10px] text-amber-300">
            COMBAT LOG
          </span>
          <span className="text-sm text-slate-400">
            Ronde {battle.turnNumber}
          </span>
        </div>

        <div className="h-44 overflow-y-auto pr-1 space-y-1.5 text-base leading-snug">
          {battle.log.map((entry, idx) => (
            <p key={idx} className={getLogColorClass(entry.kind)}>
              <span className="text-slate-500 mr-1">[T{entry.turn}]</span>
              {entry.message}
            </p>
          ))}
          <div ref={logEndRef} />
        </div>
      </section>
    </div>
  );
}
