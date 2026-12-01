import { DISTANCE_SECTION } from '../config/birthday';
import type { PortraitId } from '../types/experience';
import { YaliniStickerLayer } from './YaliniStickerLayer';

export interface DistanceSectionProps {
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

/**
 * Romantic India <-> Malaysia long-distance section with glowing location markers
 * and a subtle animated heart travelling along the curved connection.
 */
export function DistanceSection({
  reducedMotion = false,
  onInspectSticker,
}: DistanceSectionProps) {
  return (
    <section
      id="distance-connection"
      aria-label={DISTANCE_SECTION.heading}
      className="relative mx-auto w-full max-w-4xl px-5 py-14 text-center sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer
        section="distance"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />
      <div className="rounded-2xl border border-[var(--her-border-muted)] bg-gradient-to-b from-[#24161e]/90 to-[#191016]/95 px-6 py-10 sm:px-12 sm:py-14">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Across the Miles
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-4xl">
          {DISTANCE_SECTION.heading}
        </h2>

        <div className="my-8 flex flex-col items-center justify-center gap-4 sm:my-10 sm:flex-row sm:gap-6">
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-[var(--her-accent-peach)] shadow-[0_0_14px_rgba(246,184,158,0.9)]" />
            <span className="font-mono-tech text-xs tracking-[0.26em] text-[var(--her-ink-ivory)] sm:text-sm">
              {DISTANCE_SECTION.leftLabel}
            </span>
          </div>

          <div className="relative flex w-48 items-center justify-center sm:w-64">
            <svg viewBox="0 0 220 48" className="h-12 w-full overflow-visible" aria-hidden="true">
              <path
                id="distance-arc"
                d="M 10 34 Q 110 -4 210 34"
                fill="none"
                stroke="url(#distanceGrad)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <defs>
                <linearGradient id="distanceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F6B89E" />
                  <stop offset="50%" stopColor="#E88CA5" />
                  <stop offset="100%" stopColor="#E5C99B" />
                </linearGradient>
              </defs>
              <text
                fontSize="12"
                fill="#E88CA5"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                ♥
                <animateMotion dur="5s" repeatCount="indefinite" path="M 10 34 Q 110 -4 210 34" />
              </text>
            </svg>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-[var(--her-accent-champagne)] shadow-[0_0_14px_rgba(229,201,155,0.9)]" />
            <span className="font-mono-tech text-xs tracking-[0.26em] text-[var(--her-ink-ivory)] sm:text-sm">
              {DISTANCE_SECTION.rightLabel}
            </span>
          </div>
        </div>

        <p className="font-editorial mx-auto max-w-2xl text-lg leading-relaxed text-[var(--her-ink-secondary)] sm:text-xl">
          {DISTANCE_SECTION.message}
        </p>
      </div>
    </section>
  );
}

