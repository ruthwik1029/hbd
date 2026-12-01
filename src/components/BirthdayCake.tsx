import { useEffect, useRef, useState } from 'react';
import { BIRTHDAY_CAKE } from '../config/birthday';
import type { PortraitId } from '../types/experience';
import { PhotoBurstReveal } from './PhotoBurstReveal';
import { YaliniStickerLayer } from './YaliniStickerLayer';

export interface BirthdayCakeProps {
  readonly onCelebrate?: (x: number, y: number) => void;
  readonly onDiscover?: (id: string, x: number, y: number) => void;
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

/**
 * Interactive birthday cake for Kutti with custom frosted SVG illustration,
 * flickering candles, tap/click blow-out, and optional permission-based mic blow.
 */
export function BirthdayCake({
  onCelebrate,
  onDiscover,
  reducedMotion = false,
  onInspectSticker,
}: BirthdayCakeProps) {
  const [candlesLit, setCandlesLit] = useState(true);
  const [glowPulse, setGlowPulse] = useState(false);
  const [listeningMic, setListeningMic] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopMic = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setListeningMic(false);
  };

  useEffect(() => {
    return () => {
      stopMic();
    };
  }, []);

  const extinguishCandles = (x?: number, y?: number) => {
    stopMic();
    setCandlesLit(false);
    setGlowPulse(true);
    onCelebrate?.(
      x ?? (typeof window !== 'undefined' ? window.innerWidth * 0.5 : 400),
      y ?? (typeof window !== 'undefined' ? window.innerHeight * 0.5 : 300),
    );
    window.setTimeout(() => setGlowPulse(false), 1200);
  };

  const handleMicBlow = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      extinguishCandles();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setListeningMic(true);
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const checkBlow = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        if (avg > 42) {
          void ctx.close();
          extinguishCandles();
          return;
        }
        rafRef.current = requestAnimationFrame(checkBlow);
      };
      rafRef.current = requestAnimationFrame(checkBlow);
    } catch {
      // Fallback cleanly if permission denied
      setListeningMic(false);
    }
  };

  return (
    <section
      id="birthday-cake"
      aria-label={BIRTHDAY_CAKE.prompt}
      className="relative mx-auto w-full max-w-3xl px-5 py-14 text-center sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer
        section="cake"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />
      <div
        className={`relative rounded-2xl border border-[var(--her-border-muted)] px-6 py-10 transition-all duration-700 sm:px-12 sm:py-12 ${
          glowPulse
            ? 'bg-gradient-to-b from-[#3d212e] via-[#2b1822] to-[#1d1218] shadow-[0_0_80px_rgba(232,140,165,0.35)]'
            : 'bg-[var(--her-bg-surface)]/90'
        }`}
      >
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Birthday Wish
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-4xl">
          {BIRTHDAY_CAKE.prompt}
        </h2>

        <div className="mx-auto my-8 flex justify-center">
          <svg
            width="240"
            height="190"
            viewBox="0 0 240 190"
            fill="none"
            aria-label="Birthday cake with candles"
            className="max-w-full"
          >
            {/* Plate */}
            <ellipse cx="120" cy="168" rx="98" ry="12" fill="#E5C99B" fillOpacity="0.35" />
            <ellipse cx="120" cy="165" rx="90" ry="9" fill="#FCF7F2" fillOpacity="0.22" />

            {/* Bottom tier */}
            <rect x="48" y="114" width="144" height="48" rx="12" fill="#F7C5D2" />
            <path
              d="M48 124 Q66 134 84 124 T120 124 T156 124 T192 124 L192 114 L48 114 Z"
              fill="#FCF7F2"
            />
            {/* Top tier */}
            <rect x="70" y="72" width="100" height="44" rx="10" fill="#F6B89E" />
            <path
              d="M70 82 Q86 91 102 82 T138 82 T170 82 L170 72 L70 72 Z"
              fill="#FCF7F2"
            />

            {/* Floral accents on cake */}
            <circle cx="88" cy="140" r="5" fill="#E88CA5" />
            <circle cx="120" cy="142" r="5" fill="#E5C99B" />
            <circle cx="152" cy="140" r="5" fill="#CBB7E8" />
            <circle cx="102" cy="100" r="4" fill="#E88CA5" />
            <circle cx="138" cy="100" r="4" fill="#8FB399" />

            {/* Three candles */}
            {[94, 120, 146].map((cx, i) => (
              <g key={cx}>
                <rect x={cx - 3.5} y="42" width="7" height="30" rx="3" fill={i === 1 ? '#E5C99B' : '#E88CA5'} />
                <line x1={cx} y1="36" x2={cx} y2="42" stroke="#FCF7F2" strokeWidth="1.5" />
                {candlesLit && (
                  <g className="animate-candle-flicker" style={{ transformOrigin: `${cx}px 36px` }}>
                    <ellipse cx={cx} cy="27" rx="7" ry="10" fill="#E5C99B" fillOpacity="0.28" />
                    <path
                      d={`M ${cx} 19 C ${cx + 4.5} 26 ${cx + 4} 34 ${cx} 35 C ${cx - 4} 34 ${cx - 4.5} 26 ${cx} 19 Z`}
                      fill="#FFD782"
                    />
                    <ellipse cx={cx} cy="29" rx="2" ry="3.5" fill="#FFF7E2" />
                  </g>
                )}
              </g>
            ))}
          </svg>
        </div>

        {candlesLit ? (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                extinguishCandles(rect.left + rect.width * 0.5, rect.top);
              }}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/70 bg-[#e88ca5]/25 px-6 py-2.5 text-xs uppercase tracking-[0.18em] text-[var(--her-ink-ivory)] transition-all hover:bg-[#e88ca5]/40"
            >
              {BIRTHDAY_CAKE.buttonLabel}
            </button>

            {typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia) && (
              <button
                type="button"
                onClick={listeningMic ? stopMic : handleMicBlow}
                className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] bg-[var(--her-bg-void)]/60 px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)] transition-colors hover:text-[var(--her-ink-ivory)]"
              >
                {listeningMic ? 'Listening… Blow gently' : BIRTHDAY_CAKE.micLabel}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="font-editorial mx-auto max-w-lg text-2xl italic text-[var(--her-accent-blush)]">
              {BIRTHDAY_CAKE.revealedWish}
            </p>
            <PhotoBurstReveal
              active
              preset="celebration"
              stickerIds={['st-12', 'st-20', 'st-28', 'st-30']}
              note="Eighteen candles blown out — and every single one cheering for your happiness."
              reducedMotion={reducedMotion}
              onInspectPhoto={onInspectSticker}
            />
            <button
              type="button"
              onClick={() => setCandlesLit(true)}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)] transition-colors hover:text-[var(--her-ink-ivory)]"
            >
              {BIRTHDAY_CAKE.relightLabel}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            onDiscover?.('disc-cake', rect.left + rect.width * 0.5, rect.top);
          }}
          aria-label="Inspect hidden cake wish"
          className="font-mono-tech mt-5 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--her-border-muted)] px-3 py-1 text-[9px] uppercase tracking-[0.14em] text-[var(--her-accent-blush)] hover:border-[var(--her-accent-rose)]"
        >
          ✿ Sweet Wish
        </button>
      </div>
    </section>
  );
}

