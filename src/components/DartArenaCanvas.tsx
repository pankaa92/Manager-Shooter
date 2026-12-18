import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { DartArcadeScene } from '../game/DartArcadeScene';
import { DartThrowRecord, PlayerSetupConfig } from '../types/game';

interface DartArenaCanvasProps {
  setup: PlayerSetupConfig;
  roundKey: number;
  onDartScored: (record: DartThrowRecord) => void;
  onAimStateChange: (isAiming: boolean, powerPct: number) => void;
}

export function DartArenaCanvas({
  setup,
  roundKey,
  onDartScored,
  onAimStateChange,
}: DartArenaCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scoredRef = useRef(onDartScored);
  const aimRef = useRef(onAimStateChange);
  const [sceneError, setSceneError] = useState<string | null>(null);

  scoredRef.current = onDartScored;
  aimRef.current = onAimStateChange;

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    setSceneError(null);
    const rect = host.getBoundingClientRect();
    const width = Math.max(280, Math.floor(rect.width || host.clientWidth || window.innerWidth - 16));
    const height = Math.max(220, Math.floor(rect.height || host.clientHeight || window.innerHeight - 130));

    let game: Phaser.Game | null = null;
    let scene: DartArcadeScene | null = null;
    let rafId = 0;

    try {
      scene = new DartArcadeScene(setup, {
        onDartScored: (record) => scoredRef.current(record),
        onAimStateChange: (isAiming, powerPct) => aimRef.current(isAiming, powerPct),
        onError: (msg) => setSceneError(msg),
      });

      game = new Phaser.Game({
        type: Phaser.CANVAS,
        parent: host,
        width,
        height,
        backgroundColor: '#0E1015',
        scale: {
          mode: Phaser.Scale.NONE,
        },
        scene: [scene],
        input: {
          activePointers: 2,
        },
        render: {
          antialias: true,
          pixelArt: false,
        },
      });

      if (game.canvas) {
        game.canvas.style.display = 'block';
      }
    } catch (err) {
      setSceneError(err instanceof Error ? err.message : 'Failed to initialize game canvas');
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || !game) return;
      const w = Math.max(280, Math.floor(entry.contentRect.width));
      const h = Math.max(220, Math.floor(entry.contentRect.height));
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (game && game.isBooted && game.scale && (game.scale.width !== w || game.scale.height !== h)) {
          game.scale.resize(w, h);
        }
      });
    });
    observer.observe(host);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      scene?.shutdownScene();
      game?.destroy(true);
    };
  }, [setup, roundKey]);

  return (
    <div className="relative flex-1 min-h-[220px] w-full h-full overflow-hidden rounded-xl border border-white/10 bg-[#0E1015]">
      <div
        ref={containerRef}
        className="w-full h-full touch-none select-none"
        aria-label="Interactive dartboard arcade canvas"
      />
      {sceneError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0E1015]/95 p-6 text-center">
          <p className="font-display text-2xl font-bold text-[#FF2A4B]">Canvas Error</p>
          <p className="mt-2 max-w-md text-sm text-slate-300">{sceneError}</p>
        </div>
      )}
    </div>
  );
}
