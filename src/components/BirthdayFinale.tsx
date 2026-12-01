import { useState } from 'react';
import { BIRTHDAY_FINALE } from '../config/birthday';
import type { PortraitId } from '../types/experience';
import { PhotoBurstReveal } from './PhotoBurstReveal';
import { YaliniStickerLayer } from './YaliniStickerLayer';

export interface BirthdayFinaleProps {
  readonly onReplayExperience: () => void;
  readonly onReturnToMemories: () => void;
  readonly onCelebrate?: (x: number, y: number) => void;
  readonly onDiscover?: (id: string, x: number, y: number) => void;
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

/**
 * Emotional birthday finale celebrating Yalini (Kutti) with warm luminous
 * background, floral accents, controlled photo collage burst, and replay actions.
 */
export function BirthdayFinale({
  onReplayExperience,
  onReturnToMemories,
  onCelebrate,
  onDiscover,
  reducedMotion = false,
  onInspectSticker,
}: BirthdayFinaleProps) {
  const [collageActive, setCollageActive] = useState(true);
  const [burstNonce, setBurstNonce] = useState(0);

  return (
    <section
      id="birthday-finale"
      aria-label="Final birthday surprise for Kutti"
      className="relative mx-auto w-full max-w-4xl px-5 pt-10 pb-24 text-center sm:px-8 sm:pb-32"
    >
      <YaliniStickerLayer
        section="finale"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />
      <div
        className="relative overflow-hidden rounded-3xl border border-[var(--her-accent-champagne)]/45 px-6 py-14 sm:px-12 sm:py-16"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(232, 140, 165, 0.24) 0%, rgba(229, 201, 155, 0.14) 40%, rgba(29, 18, 24, 0.96) 100%)',
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const cx = rect.left + rect.width * 0.5;
            const cy = rect.top + rect.height * 0.5;
            onCelebrate?.(cx, cy);
            onDiscover?.('disc-finale', cx, cy);
            setCollageActive(true);
            setBurstNonce((n) => n + 1);
          }}
          aria-label="Tap heart for birthday celebration"
          className="mx-auto mb-5 inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[var(--her-accent-rose)]/50 bg-[#e88ca5]/20 text-xl text-[var(--her-accent-blush)] transition-transform hover:scale-110"
        >
          ♥
        </button>

        <h2 className="font-editorial text-4xl font-normal tracking-[0.02em] text-[var(--her-ink-ivory)] sm:text-5xl">
          {BIRTHDAY_FINALE.heading}
        </h2>
        <p className="font-editorial mt-4 text-2xl italic text-[var(--her-accent-champagne)]">
          {BIRTHDAY_FINALE.line1}
        </p>
        <p className="font-editorial mx-auto mt-3 max-w-xl text-lg leading-relaxed text-[var(--her-ink-ivory)]/90 sm:text-xl">
          {BIRTHDAY_FINALE.line2}
        </p>
        <p className="font-handwriting mt-6 text-3xl text-[var(--her-accent-blush)] sm:text-4xl">
          {BIRTHDAY_FINALE.signoff}
        </p>

        {collageActive && (
          <div className="mt-8">
            <PhotoBurstReveal
              active
              preset="romantic"
              stickerIds={['st-10', 'st-13', 'st-18', 'st-24', 'st-29']}
              note="Eighteen years of light, kindness, and that unforgettable smile."
              reducedMotion={reducedMotion}
              replayNonce={burstNonce}
              onInspectPhoto={onInspectSticker}
              onReplay={() => setBurstNonce((n) => n + 1)}
            />
          </div>
        )}

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReplayExperience}
            className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/70 bg-[#e88ca5]/25 px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[var(--her-ink-ivory)] transition-colors hover:bg-[#e88ca5]/40"
          >
            {BIRTHDAY_FINALE.replayLabel}
          </button>
          <button
            type="button"
            onClick={onReturnToMemories}
            className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/80 px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[var(--her-ink-secondary)] transition-colors hover:text-[var(--her-ink-ivory)]"
          >
            {BIRTHDAY_FINALE.memoriesLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
