import { useEffect, useRef } from 'react';
import { CaricatureMood, ManagerAppearance } from '../types/game';
import { drawManagerCaricature } from '../utils/caricatureCanvas';

interface CaricaturePreviewProps {
  appearance: ManagerAppearance;
  mood?: CaricatureMood;
  size?: number;
  showTargetRings?: boolean;
  responsive?: boolean;
  className?: string;
}

export function CaricaturePreview({
  appearance,
  mood = 'smug',
  size = 200,
  showTargetRings = false,
  responsive = false,
  className = '',
}: CaricaturePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    drawManagerCaricature(ctx, size, appearance, mood);

    if (showTargetRings) {
      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.46;

      ctx.strokeStyle = 'rgba(255, 42, 75, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 107, 26, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
      ctx.stroke();

      // Bullseye center target
      ctx.fillStyle = 'rgba(255, 42, 75, 0.45)';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.restore();
  }, [appearance, mood, size, showTargetRings]);

  return (
    <canvas
      ref={canvasRef}
      style={responsive ? { width: '100%', height: '100%' } : { width: size, height: size }}
      className={`rounded-full block ${className}`}
      aria-label={`Cartoon caricature preview (${appearance.gender}, ${mood})`}
    />
  );
}
