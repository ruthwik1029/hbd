import { useCallback, useEffect, useRef, useState } from 'react';
import { SCRATCH_CARD_CONTENT } from '../config/loveExpansion';

export interface ScratchRevealProps {
  readonly onReveal?: (x: number, y: number) => void;
}

const CANVAS_W = 420;
const CANVAS_H = 220;

/**
 * "A Little Secret Is Waiting for You" — Touch- and mouse-friendly Canvas
 * scratch-to-reveal card with an accessible fallback button.
 */
export function ScratchReveal({ onReveal }: ScratchRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const revealedRef = useRef(false);
  const [revealed, setRevealed] = useState(false);
  const [progressPct, setProgressPct] = useState(0);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    if (typeof ctx.createLinearGradient === 'function') {
      const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
      grad.addColorStop(0, '#E88CA5');
      grad.addColorStop(0.5, '#E5C99B');
      grad.addColorStop(1, '#F6B89E');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = '#E88CA5';
    }
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.fillStyle = 'rgba(52, 28, 39, 0.72)';
    ctx.font = '500 14px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♥  Scratch gently to uncover  ♥', CANVAS_W * 0.5, CANVAS_H * 0.5);
  }, []);

  useEffect(() => {
    paintFoil();
  }, [paintFoil]);

  const completeReveal = useCallback(
    (x?: number, y?: number) => {
      if (revealedRef.current) return;
      revealedRef.current = true;
      setRevealed(true);
      setProgressPct(100);
      onReveal?.(
        x ?? (typeof window !== 'undefined' ? window.innerWidth * 0.5 : 400),
        y ?? (typeof window !== 'undefined' ? window.innerHeight * 0.5 : 300),
      );
    },
    [onReveal],
  );

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * CANVAS_W;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * CANVAS_H;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    // Sample every 12th pixel for lag-free progress estimation
    try {
      const data = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
      let cleared = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += 48) {
        total++;
        if (data[i] < 64) cleared++;
      }
      const pct = Math.round((cleared / Math.max(1, total)) * 100);
      setProgressPct(pct);
      if (pct >= 45) {
        completeReveal(clientX, clientY);
      }
    } catch {
      // Ignore canvas readback errors in restricted test environments
    }
  };

  return (
    <section
      id="scratch-reveal"
      aria-label={SCRATCH_CARD_CONTENT.heading}
      className="mx-auto w-full max-w-2xl px-5 py-14 text-center sm:px-8 sm:py-20"
    >
      <div className="mb-7">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Secret Card
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-4xl">
          {SCRATCH_CARD_CONTENT.heading}
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)]">
          {SCRATCH_CARD_CONTENT.instruction}
        </p>
      </div>

      <div className="her-paper-texture relative mx-auto overflow-hidden rounded-2xl border-2 border-[#e5c99b] p-6 text-[var(--her-paper-ink)] shadow-[0_20px_60px_rgba(0,0,0,0.4)] sm:p-9">
        <span aria-hidden="true" className="absolute top-3 left-3 text-sm text-[#c75d7c]">
          ✿
        </span>
        <span aria-hidden="true" className="absolute top-3 right-3 text-sm text-[#c75d7c]">
          ✿
        </span>

        <div className="relative flex min-h-[190px] items-center justify-center">
          <p
            className={`font-editorial max-w-lg text-lg leading-relaxed text-[#341c27] transition-opacity duration-500 sm:text-xl ${
              revealed ? 'opacity-100' : 'opacity-90'
            }`}
          >
            {SCRATCH_CARD_CONTENT.hiddenMessage}
          </p>

          {!revealed && (
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              aria-label="Scratch surface to reveal birthday secret"
              onPointerDown={(e) => {
                scratchingRef.current = true;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (scratchingRef.current) scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                scratchingRef.current = false;
              }}
              onPointerLeave={() => {
                scratchingRef.current = false;
              }}
              className="absolute inset-0 h-full w-full cursor-crosshair touch-none rounded-xl"
            />
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#6e2541]/15 pt-3">
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#6e2541]/75">
            {revealed ? 'Uncovered ♥' : `${progressPct}% uncovered`}
          </span>

          {!revealed && (
            <button
              type="button"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                completeReveal(rect.left + rect.width * 0.5, rect.top);
              }}
              className="font-mono-tech cursor-pointer rounded-full border border-[#6e2541]/35 bg-[#6e2541] px-4 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#fcf7f2] transition-colors hover:bg-[#8a3153]"
            >
              {SCRATCH_CARD_CONTENT.fallbackButton}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

