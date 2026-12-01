import { useEffect, useRef, useState } from 'react';
import {
  BIRTHDAY_HEART_BUDGET,
  BIRTHDAY_HEART_COPY,
  BIRTHDAY_HEART_TIMING,
} from '../config/birthdayHeartConfig';
import { YALINI_STICKER_ASSETS } from '../config/yaliniStickers';
import {
  createHeartParticlePool,
  stepHeartParticles,
  type HeartParticlePool,
} from '../engine/birthdayHeartParticles';
import { renderHeartParticles } from '../engine/birthdayHeartRenderer';
import { useExperience } from '../state/experienceStore';

export interface BirthdayHeartOpeningProps {
  readonly onBloom?: (x: number, y: number) => void;
}

/**
 * Signature Red ASCII Galaxy Heart opening for Yalini's 18th Birthday.
 * Renders a reverse-explosion red ASCII galaxy converging into a glowing heart
 * with YALINI / 18TH BIRTHDAY at its center.
 */
export function BirthdayHeartOpening({ onBloom }: BirthdayHeartOpeningProps) {
  const {
    reducedMotion,
    state: { hasEnteredExperience },
    enterExperience,
  } = useExperience();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const poolRef = useRef<HeartParticlePool | null>(null);
  const burstingRef = useRef(false);
  const burstStartMsRef = useRef(0);
  const [phase, setPhase] = useState<'converging' | 'name' | 'ready'>(
    reducedMotion ? 'ready' : 'converging',
  );

  useEffect(() => {
    if (hasEnteredExperience) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const count = isMobile
      ? BIRTHDAY_HEART_BUDGET.mobileCount
      : BIRTHDAY_HEART_BUDGET.desktopCount;
    const pool = createHeartParticlePool(count);
    poolRef.current = pool;

    let viewW = typeof window !== 'undefined' ? window.innerWidth : 1280;
    let viewH = typeof window !== 'undefined' ? window.innerHeight : 800;

    const syncSize = () => {
      viewW = typeof window !== 'undefined' ? window.innerWidth : 1280;
      viewH = typeof window !== 'undefined' ? window.innerHeight : 800;
      const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    window.addEventListener('resize', syncSize);

    if (reducedMotion) {
      stepHeartParticles(pool, 5, true, false, 0);
      renderHeartParticles(ctx, pool, viewW, viewH, 1);
      setPhase('ready');
      return () => {
        window.removeEventListener('resize', syncSize);
      };
    }

    let rafId: number | null = null;
    let startMs: number | null = null;
    let currentPhase: 'converging' | 'name' | 'ready' = 'converging';

    const tick = (ts: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      if (startMs === null) startMs = ts;
      const elapsedSec = (ts - startMs) * 0.001;
      const burstElapsedSec = burstingRef.current
        ? (ts - burstStartMsRef.current) * 0.001
        : 0;

      stepHeartParticles(
        pool,
        elapsedSec,
        false,
        burstingRef.current,
        burstElapsedSec,
      );

      const glowStrength =
        elapsedSec < BIRTHDAY_HEART_TIMING.attractionEndSec
          ? 0.4
          : elapsedSec < BIRTHDAY_HEART_TIMING.completionEndSec
            ? 0.75
            : 1;
      renderHeartParticles(ctx, pool, viewW, viewH, glowStrength);

      if (currentPhase === 'converging' && elapsedSec >= BIRTHDAY_HEART_TIMING.convergenceEndSec) {
        currentPhase = 'name';
        setPhase('name');
      } else if (currentPhase === 'name' && elapsedSec >= BIRTHDAY_HEART_TIMING.completionEndSec) {
        currentPhase = 'ready';
        setPhase('ready');
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', syncSize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [hasEnteredExperience, reducedMotion]);

  if (hasEnteredExperience) {
    return null;
  }

  const handleEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onBloom?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
    burstingRef.current = true;
    burstStartMsRef.current = typeof performance !== 'undefined' ? performance.now() : Date.now();
    enterExperience();
  };

  return (
    <section
      aria-label="Opening dedication for Yalini"
      className="fixed inset-0 z-50 box-border flex w-full max-w-full flex-col items-center justify-between overflow-hidden bg-[#060306] px-3 py-4 text-center sm:px-6 sm:py-8"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Top discreet skip + subtle cameo reveal after convergence */}
      <div className="relative z-10 flex w-full max-w-5xl items-center justify-between">
        <div
          className={`transition-all duration-700 ${
            phase === 'converging' ? 'scale-90 opacity-0' : 'scale-100 opacity-95'
          }`}
        >
          <img
            src={YALINI_STICKER_ASSETS['photo-05']}
            alt="Yalini birthday cameo"
            className="h-11 w-11 rounded-full object-contain drop-shadow-md sm:h-14 sm:w-14"
          />
        </div>
        <button
          type="button"
          onClick={enterExperience}
          className="font-mono-tech cursor-pointer rounded-full border border-white/15 bg-black/40 px-3 py-1 text-[9px] uppercase tracking-[0.14em] text-[#f2d6dc]/85 transition-colors hover:border-[#ff7a8a] hover:text-white sm:px-3.5 sm:py-1.5 sm:text-[10px] sm:tracking-[0.18em]"
        >
          {BIRTHDAY_HEART_COPY.skipButton}
        </button>
      </div>

      {/* Central heart typography */}
      <div
        className={`relative z-10 my-auto flex w-full max-w-[min(26rem,calc(100%-16px))] flex-col items-center gap-1 rounded-2xl bg-[#060306]/45 px-4 py-3 backdrop-blur-[2px] transition-all duration-700 sm:gap-1.5 sm:px-6 sm:py-4 ${
          phase === 'converging' ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <span className="font-mono-tech text-[9px] uppercase tracking-[0.22em] text-[#ff7a8a] sm:text-xs sm:tracking-[0.28em]">
          {BIRTHDAY_HEART_COPY.secondaryBadge}
        </span>
        <h1 className="font-editorial text-4xl font-semibold tracking-[0.12em] text-[#fff5f7] drop-shadow-[0_0_24px_rgba(255,59,78,0.75)] sm:text-6xl sm:tracking-[0.14em]">
          {BIRTHDAY_HEART_COPY.primaryName}
        </h1>
        <p className="font-editorial text-xs italic text-[#ffd6de] sm:text-base">
          {BIRTHDAY_HEART_COPY.supportingLine} The one I lovingly call Kutti.
        </p>
      </div>

      {/* Bottom emotional reveal & Enter button */}
      <div className="relative z-10 flex w-full max-w-[min(36rem,calc(100%-8px))] flex-col items-center gap-2 rounded-2xl bg-[#060306]/75 px-3 py-3.5 backdrop-blur-xs sm:gap-3 sm:px-6 sm:py-5">
        <p className="font-handwriting text-2xl text-[#ff9aa8] sm:text-3xl">
          {BIRTHDAY_HEART_COPY.heyKutti}
        </p>
        <p className="font-editorial max-w-full text-xs leading-relaxed text-[#fcf7f2]/90 sm:text-base">
          {BIRTHDAY_HEART_COPY.emotionalLine}
        </p>
        <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#ff7a8a] sm:text-xs sm:tracking-[0.22em]">
          {BIRTHDAY_HEART_COPY.happyBirthdayLine}
        </p>

        <button
          type="button"
          onClick={handleEnter}
          aria-label="Enter experience for Yalini"
          className="font-mono-tech mt-1 max-w-full cursor-pointer rounded-full border border-[#ff7a8a]/80 bg-gradient-to-r from-[#b8142c]/70 via-[#f02d3a]/70 to-[#d91e36]/70 px-5 py-2.5 text-[10px] uppercase tracking-[0.13em] text-white shadow-[0_0_28px_rgba(240,45,58,0.45)] transition-all hover:scale-[1.03] hover:shadow-[0_0_38px_rgba(255,59,78,0.7)] sm:px-8 sm:py-3 sm:text-xs sm:tracking-[0.18em]"
        >
          {BIRTHDAY_HEART_COPY.enterButton}
        </button>
      </div>
    </section>
  );
}
