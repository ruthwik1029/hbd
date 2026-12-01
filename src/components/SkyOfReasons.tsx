import { useMemo, useState } from 'react';
import { SKY_REASONS_CONTENT } from '../config/loveExpansion';
import type { PortraitId } from '../types/experience';
import { PhotoBurstReveal } from './PhotoBurstReveal';
import { YaliniStickerLayer } from './YaliniStickerLayer';

// 18 well-spaced star coordinates across the sky [x%, y%]
const STAR_POSITIONS: readonly { readonly x: number; readonly y: number }[] = [
  { x: 10, y: 22 }, { x: 22, y: 14 }, { x: 36, y: 24 }, { x: 50, y: 16 }, { x: 64, y: 22 }, { x: 78, y: 14 },
  { x: 90, y: 26 }, { x: 14, y: 50 }, { x: 28, y: 44 }, { x: 42, y: 54 }, { x: 58, y: 46 }, { x: 72, y: 52 },
  { x: 86, y: 48 }, { x: 18, y: 78 }, { x: 34, y: 74 }, { x: 50, y: 82 }, { x: 68, y: 74 }, { x: 82, y: 78 },
];

export interface SkyOfReasonsProps {
  readonly onStarLit?: (x: number, y: number) => void;
  readonly onDiscover?: (id: string, x: number, y: number) => void;
  readonly discoveredIds?: readonly string[];
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

/**
 * "A Sky Full of Reasons I Appreciate You" — 18 interactive glowing stars
 * that reveal distinct reasons and connect into a celebratory constellation.
 */
export function SkyOfReasons({
  onStarLit,
  onDiscover,
  discoveredIds = [],
  reducedMotion = false,
  onInspectSticker,
}: SkyOfReasonsProps) {
  const [litIndices, setLitIndices] = useState<number[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const total = SKY_REASONS_CONTENT.reasons.length;
  const allDiscovered = litIndices.length >= total;
  const secretFound = discoveredIds.includes('disc-sky');

  const lines = useMemo(() => {
    const pairs: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    for (let i = 1; i < litIndices.length; i++) {
      const a = STAR_POSITIONS[litIndices[i - 1]];
      const b = STAR_POSITIONS[litIndices[i]];
      if (a && b) pairs.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
    return pairs;
  }, [litIndices]);

  const handleStarClick = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onStarLit?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
    setActiveIndex(idx);
    setLitIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  return (
    <section
      id="sky-of-reasons"
      aria-label={SKY_REASONS_CONTENT.heading}
      className="relative mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer
        section="sky-of-reasons"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />
      <div className="mb-8 text-center sm:mb-10">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Night Sky · {litIndices.length} / {total} Reasons Discovered
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          {SKY_REASONS_CONTENT.heading}
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
          {SKY_REASONS_CONTENT.subtitle}
        </p>
      </div>

      <div
        className="relative h-[320px] w-full overflow-hidden rounded-2xl border border-[var(--her-border-muted)] sm:h-[360px]"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(203, 183, 232, 0.16) 0%, rgba(25, 16, 30, 0.96) 65%, #110a14 100%)',
        }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {lines.map((ln, idx) => (
            <line
              key={idx}
              x1={ln.x1}
              y1={ln.y1}
              x2={ln.x2}
              y2={ln.y2}
              stroke="#E5C99B"
              strokeOpacity="0.45"
              strokeWidth="0.45"
            />
          ))}
        </svg>

        {SKY_REASONS_CONTENT.reasons.map((reason, idx) => {
          const pos = STAR_POSITIONS[idx];
          const isLit = litIndices.includes(idx);
          const isActive = activeIndex === idx;
          return (
            <button
              key={reason}
              type="button"
              onClick={(e) => handleStarClick(idx, e)}
              aria-label={`Reason star ${idx + 1}: ${reason}`}
              aria-pressed={isLit}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full p-2 transition-transform ${
                isActive ? 'scale-125' : 'hover:scale-110'
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-xs transition-all ${
                  isActive
                    ? 'bg-[#e88ca5] text-[#140c11] shadow-[0_0_18px_rgba(232,140,165,0.95)]'
                    : isLit
                      ? 'bg-[#e5c99b]/35 text-[#fcf7f2] shadow-[0_0_12px_rgba(229,201,155,0.7)]'
                      : 'bg-white/10 text-white/75'
                }`}
              >
                ✦
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            onDiscover?.('disc-sky', rect.left + rect.width * 0.5, rect.top);
          }}
          aria-label="Inspect secret shooting star"
          className={`font-mono-tech absolute right-3 bottom-3 cursor-pointer rounded-full border px-3 py-1 text-[9px] uppercase tracking-[0.14em] transition-colors ${
            secretFound
              ? 'border-[var(--her-accent-rose)]/60 bg-black/40 text-[var(--her-accent-blush)]'
              : 'border-[var(--her-border-muted)] bg-black/30 text-[var(--her-accent-champagne)] hover:border-[var(--her-accent-rose)]'
          }`}
        >
          {secretFound ? 'Shooting Star Found ♥' : '✧ Shooting Star'}
        </button>
      </div>

      <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/95 px-6 py-5 text-center sm:flex-row sm:text-left">
        <div role="status" aria-live="polite" className="space-y-1">
          <p className="font-editorial text-xl text-[var(--her-ink-ivory)] sm:text-2xl">
            {activeIndex !== null
              ? SKY_REASONS_CONTENT.reasons[activeIndex]
              : 'Tap any star above to reveal a reason.'}
          </p>
          {allDiscovered && (
            <p className="font-editorial text-base italic text-[var(--her-accent-blush)]">
              {SKY_REASONS_CONTENT.completionMessage}
            </p>
          )}
        </div>

        {litIndices.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setLitIndices([]);
              setActiveIndex(null);
            }}
            className="font-mono-tech shrink-0 cursor-pointer rounded-full border border-[var(--her-border-muted)] px-4 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
          >
            Replay Sky
          </button>
        )}
      </div>

      {(allDiscovered || secretFound) && (
        <div className="mt-6">
          <PhotoBurstReveal
            active
            preset="celebration"
            stickerIds={['st-13', 'st-18', 'st-25', 'st-30']}
            note="Eighteen stars lit across your night sky — every single one shining for you, Kutti."
            reducedMotion={reducedMotion}
            onInspectPhoto={onInspectSticker}
          />
        </div>
      )}
    </section>
  );
}

