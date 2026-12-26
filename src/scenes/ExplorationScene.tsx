import { useEffect, useRef } from 'react';
import { DialogBox } from '../components/DialogBox';
import { QuestTrackerHUD } from '../components/QuestTrackerHUD';
import { getMapById } from '../data/maps';
import { findInteractableNpc } from '../engine/exploration/movement';
import { Camera } from '../renderer/Camera';
import {
  EXPLORATION_VIEWPORT_HEIGHT,
  EXPLORATION_VIEWPORT_WIDTH,
  TilemapRenderer,
} from '../renderer/TilemapRenderer';
import { useGameStore } from '../stores/useGameStore';
import type { Direction } from '../types/map';

const STEP_DURATION_MS = 135;
const BLOCKED_COOLDOWN_MS = 120;

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

const INTERACT_KEYS = new Set(['Space', 'Enter', 'KeyE']);

interface StepAnimation {
  active: boolean;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  startedAt: number;
}

export function ExplorationScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentScene = useGameStore((state) => state.currentScene);
  const currentMapId = useGameStore((state) => state.currentMapId);
  const playerPosition = useGameStore((state) => state.playerPosition);
  const playerFacing = useGameStore((state) => state.playerFacing);
  const playerStats = useGameStore((state) => state.playerStats);
  const setScene = useGameStore((state) => state.setScene);

  const currentMap = getMapById(currentMapId);
  const nearbyNpc =
    currentScene === 'EXPLORATION'
      ? findInteractableNpc(currentMap, playerPosition, playerFacing)
      : null;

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

    const pressedDirections: Direction[] = [];
    let blockedUntil = 0;

    const initialState = useGameStore.getState();
    const initialMap = getMapById(initialState.currentMapId);

    const stepAnim: StepAnimation = {
      active: false,
      fromX: initialState.playerPosition.x * initialMap.tileSize,
      fromY: initialState.playerPosition.y * initialMap.tileSize,
      toX: initialState.playerPosition.x * initialMap.tileSize,
      toY: initialState.playerPosition.y * initialMap.tileSize,
      startedAt: 0,
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const state = useGameStore.getState();

      // Kunci total input gerakan & interaksi peta saat berada di scene DIALOGUE
      if (state.currentScene !== 'EXPLORATION') {
        pressedDirections.length = 0;
        return;
      }

      if (INTERACT_KEYS.has(event.code)) {
        if (event.repeat || stepAnim.active) return;
        const activeMap = getMapById(state.currentMapId);
        const npc = findInteractableNpc(
          activeMap,
          state.playerPosition,
          state.playerFacing,
        );
        if (npc) {
          event.preventDefault();
          pressedDirections.length = 0;
          state.startDialogue(npc);
        }
        return;
      }

      const direction = KEY_TO_DIRECTION[event.code];
      if (!direction) return;

      event.preventDefault();
      if (!pressedDirections.includes(direction)) {
        pressedDirections.push(direction);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const direction = KEY_TO_DIRECTION[event.code];
      if (!direction) return;

      const idx = pressedDirections.indexOf(direction);
      if (idx !== -1) {
        pressedDirections.splice(idx, 1);
      }
    };

    const handleWindowBlur = () => {
      pressedDirections.length = 0;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);

    let animationFrameId = 0;
    const startTime = performance.now();

    const loop = (now: number) => {
      const elapsedSeconds = (now - startTime) / 1000;
      const currentState = useGameStore.getState();

      // Selesaikan animasi langkah jika waktunya sudah tercapai
      if (stepAnim.active && now - stepAnim.startedAt >= STEP_DURATION_MS) {
        stepAnim.active = false;
        stepAnim.fromX = stepAnim.toX;
        stepAnim.fromY = stepAnim.toY;
      }

      // Pastikan gerakan terkunci ketika dialog sedang aktif
      if (currentState.currentScene !== 'EXPLORATION') {
        pressedDirections.length = 0;
      }

      // Proses input gerakan berikutnya hanya saat EXPLORATION dan tidak sedang melangkah
      if (
        currentState.currentScene === 'EXPLORATION' &&
        !stepAnim.active &&
        pressedDirections.length > 0 &&
        now >= blockedUntil
      ) {
        const activeDirection = pressedDirections[pressedDirections.length - 1];
        if (activeDirection) {
          const prevMap = getMapById(currentState.currentMapId);
          const prevWorldX = currentState.playerPosition.x * prevMap.tileSize;
          const prevWorldY = currentState.playerPosition.y * prevMap.tileSize;

          const result = currentState.movePlayer(activeDirection);
          const nextMap = getMapById(result.mapId);
          const nextWorldX = result.position.x * nextMap.tileSize;
          const nextWorldY = result.position.y * nextMap.tileSize;

          if (result.encounterTriggered) {
            pressedDirections.length = 0;
            stepAnim.active = false;
            blockedUntil = now + BLOCKED_COOLDOWN_MS;
          } else if (result.portalTriggered) {
            stepAnim.active = false;
            stepAnim.fromX = nextWorldX;
            stepAnim.fromY = nextWorldY;
            stepAnim.toX = nextWorldX;
            stepAnim.toY = nextWorldY;
            blockedUntil = now + BLOCKED_COOLDOWN_MS;
          } else if (result.moved) {
            stepAnim.active = true;
            stepAnim.fromX = prevWorldX;
            stepAnim.fromY = prevWorldY;
            stepAnim.toX = nextWorldX;
            stepAnim.toY = nextWorldY;
            stepAnim.startedAt = now;
          } else {
            blockedUntil = now + BLOCKED_COOLDOWN_MS;
          }
        }
      }

      const state = useGameStore.getState();
      const activeMap = getMapById(state.currentMapId);

      let visualWorldX = state.playerPosition.x * activeMap.tileSize;
      let visualWorldY = state.playerPosition.y * activeMap.tileSize;

      if (stepAnim.active) {
        const progress = Math.min(
          1,
          (now - stepAnim.startedAt) / STEP_DURATION_MS,
        );
        visualWorldX =
          stepAnim.fromX + (stepAnim.toX - stepAnim.fromX) * progress;
        visualWorldY =
          stepAnim.fromY + (stepAnim.toY - stepAnim.fromY) * progress;
      }

      camera.follow(
        visualWorldX + activeMap.tileSize / 2,
        visualWorldY + activeMap.tileSize / 2,
        activeMap.width * activeMap.tileSize,
        activeMap.height * activeMap.tileSize,
      );

      const interactableNpc =
        state.currentScene === 'EXPLORATION'
          ? findInteractableNpc(
              activeMap,
              state.playerPosition,
              state.playerFacing,
            )
          : null;

      renderer.render(
        ctx,
        activeMap,
        camera,
        {
          worldX: Math.round(visualWorldX),
          worldY: Math.round(visualWorldY),
          facing: state.playerFacing,
          isMoving: stepAnim.active,
        },
        elapsedSeconds,
        interactableNpc?.id ?? null,
        state.defeatedEncounterIds,
      );

      animationFrameId = window.requestAnimationFrame(loop);
    };

    animationFrameId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, []);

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

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-lg text-emerald-300">
              HP {playerStats.hp}/{playerStats.maxHp}
            </span>
            <span className="text-lg text-sky-300">
              MP {playerStats.mp}/{playerStats.maxMp}
            </span>
            <span className="text-lg text-slate-400">
              Pos: ({playerPosition.x}, {playerPosition.y})
            </span>
            <button
              type="button"
              onClick={() => setScene('TITLE_SCREEN')}
              disabled={currentScene === 'DIALOGUE'}
              className="px-3 py-1.5 font-pixel text-[10px] bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 border-2 border-slate-500 cursor-pointer transition-colors"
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
          <div className="relative w-full">
            <canvas
              ref={canvasRef}
              width={EXPLORATION_VIEWPORT_WIDTH}
              height={EXPLORATION_VIEWPORT_HEIGHT}
              className="pixel-canvas block w-full aspect-[16/9] bg-slate-950 border-2 border-slate-700"
            />
            <QuestTrackerHUD />
          </div>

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

            {nearbyNpc ? (
              <span className="text-amber-300">
                Tekan Space / Enter / E — Bicara dengan {nearbyNpc.name} (
                {nearbyNpc.title})
              </span>
            ) : (
              <span className="text-emerald-400">
                Gerak: WASD / Panah &bull; Interaksi NPC: Space / Enter / E
              </span>
            )}
          </div>
        </section>
      </div>

      {/* Overlay DialogBox JRPG saat currentScene === 'DIALOGUE' */}
      {currentScene === 'DIALOGUE' && <DialogBox />}
    </main>
  );
}
