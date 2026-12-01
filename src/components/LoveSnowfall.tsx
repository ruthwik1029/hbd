import { useEffect, useRef } from 'react';

export interface LoveSnowfallProps {
  readonly reducedMotion: boolean;
  readonly densityMultiplier?: number; // e.g. 0.4 calm, 1.0 normal
}

const SNOWFALL_COLORS = [
  '#E88CA5', // rose pink
  '#F7C5D2', // blush
  '#E5C99B', // champagne
  '#FCF7F2', // soft white
  '#C94A5A', // muted red
] as const;

// Particle kinds: 0 = rose petal, 1 = mini heart, 2 = sparkle, 3 = soft blossom dot
const DESKTOP_BUDGET = 42;
const MOBILE_BUDGET = 16;

interface SnowfallBuffers {
  readonly count: number;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly vx: Float32Array;
  readonly vy: Float32Array;
  readonly size: Float32Array;
  readonly rot: Float32Array;
  readonly rotSpeed: Float32Array;
  readonly alpha: Float32Array;
  readonly phase: Float32Array;
  readonly kind: Uint8Array;
  readonly colorIdx: Uint8Array;
  readonly upward: Uint8Array;
}

function createSnowfallBuffers(count: number, w: number, h: number): SnowfallBuffers {
  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);
  const size = new Float32Array(count);
  const rot = new Float32Array(count);
  const rotSpeed = new Float32Array(count);
  const alpha = new Float32Array(count);
  const phase = new Float32Array(count);
  const kind = new Uint8Array(count);
  const colorIdx = new Uint8Array(count);
  const upward = new Uint8Array(count);

  for (let i = 0; i < count; i++) {
    const h1 = ((i * 73 + 19) % 100) / 100;
    const h2 = ((i * 37 + 41) % 100) / 100;
    const h3 = ((i * 53 + 7) % 100) / 100;
    x[i] = h1 * w;
    y[i] = h2 * h;
    vx[i] = (h3 - 0.5) * 14;
    const isUp = i % 7 === 0 ? 1 : 0;
    upward[i] = isUp;
    vy[i] = isUp ? -(12 + h2 * 14) : 16 + h3 * 22;
    size[i] = 3.2 + h1 * 4.2;
    rot[i] = h2 * Math.PI * 2;
    rotSpeed[i] = (h3 - 0.5) * 1.1;
    alpha[i] = 0.25 + h2 * 0.42;
    phase[i] = i * 0.9;
    kind[i] = i % 4;
    colorIdx[i] = i % SNOWFALL_COLORS.length;
  }

  return { count, x, y, vx, vy, size, rot, rotSpeed, alpha, phase, kind, colorIdx, upward };
}

/**
 * Single typed-array Canvas layer creating a gentle romantic Love Snowfall
 * (tiny petals, delicate hearts, glowing sparkles) with zero React re-renders per frame.
 */
export function LoveSnowfall({
  reducedMotion,
  densityMultiplier = 1,
}: LoveSnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const multRef = useRef(densityMultiplier);

  useEffect(() => {
    multRef.current = densityMultiplier;
  }, [densityMultiplier]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const budget = isMobile ? MOBILE_BUDGET : DESKTOP_BUDGET;
    let viewW = typeof window !== 'undefined' ? window.innerWidth : 1280;
    let viewH = typeof window !== 'undefined' ? window.innerHeight : 800;

    const syncSize = () => {
      viewW = typeof window !== 'undefined' ? window.innerWidth : 1280;
      viewH = typeof window !== 'undefined' ? window.innerHeight : 800;
      const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 1.5);
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    window.addEventListener('resize', syncSize);

    const buffers = createSnowfallBuffers(budget, viewW, viewH);

    const drawParticles = (timeSec: number) => {
      if (typeof ctx.translate !== 'function' || typeof ctx.clearRect !== 'function') {
        return;
      }
      ctx.clearRect(0, 0, viewW, viewH);
      const activeCount = Math.max(
        4,
        Math.min(buffers.count, Math.round(buffers.count * multRef.current)),
      );

      for (let i = 0; i < activeCount; i++) {
        const px = buffers.x[i] + Math.sin(timeSec * 0.7 + buffers.phase[i]) * 10;
        const py = buffers.y[i];
        const sz = buffers.size[i];

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(buffers.rot[i]);
        ctx.globalAlpha = buffers.alpha[i];
        ctx.fillStyle = SNOWFALL_COLORS[buffers.colorIdx[i]];

        const k = buffers.kind[i];
        if (k === 0) {
          // Tiny rose petal
          ctx.beginPath();
          ctx.ellipse(0, 0, sz * 0.55, sz, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (k === 1) {
          // Delicate mini heart
          const s = sz * 0.55;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.6);
          ctx.bezierCurveTo(s * 1.1, -s * 0.4, s * 0.9, -s * 1.2, 0, -s * 0.35);
          ctx.bezierCurveTo(-s * 0.9, -s * 1.2, -s * 1.1, -s * 0.4, 0, s * 0.6);
          ctx.fill();
        } else if (k === 2) {
          // Soft 4-point sparkle
          ctx.fillRect(-sz * 0.55, -0.6, sz * 1.1, 1.2);
          ctx.fillRect(-0.6, -sz * 0.55, 1.2, sz * 1.1);
        } else {
          // Luminous petal dot
          ctx.beginPath();
          ctx.arc(0, 0, sz * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    if (reducedMotion) {
      drawParticles(0);
      return () => {
        window.removeEventListener('resize', syncSize);
      };
    }

    let rafId: number | null = null;
    let lastTs: number | null = null;

    const tick = (ts: number) => {
      if (document.hidden) {
        lastTs = ts;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dtSec = lastTs === null ? 0.016 : Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      for (let i = 0; i < buffers.count; i++) {
        buffers.x[i] += buffers.vx[i] * dtSec;
        buffers.y[i] += buffers.vy[i] * dtSec;
        buffers.rot[i] += buffers.rotSpeed[i] * dtSec;

        if (buffers.upward[i] === 1 && buffers.y[i] < -16) {
          buffers.y[i] = viewH + 12;
        } else if (buffers.upward[i] === 0 && buffers.y[i] > viewH + 16) {
          buffers.y[i] = -12;
        }
        if (buffers.x[i] < -20) buffers.x[i] = viewW + 16;
        else if (buffers.x[i] > viewW + 20) buffers.x[i] = -16;
      }

      drawParticles(ts * 0.001);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', syncSize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}

