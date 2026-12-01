import { BIRTHDAY_APPRECIATION } from '../config/birthday';
import type { PortraitId } from '../types/experience';
import { YaliniStickerLayer } from './YaliniStickerLayer';

export interface BirthdayMessageProps {
  readonly onFlowerTap?: (x: number, y: number) => void;
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

/**
 * Editorial personal appreciation section celebrating who Yalini (Kutti) is.
 */
export function BirthdayMessage({
  onFlowerTap,
  reducedMotion = false,
  onInspectSticker,
}: BirthdayMessageProps) {
  return (
    <section
      id="birthday-message"
      aria-label={BIRTHDAY_APPRECIATION.heading}
      className="relative mx-auto w-full max-w-4xl px-5 py-16 sm:px-8 sm:py-24"
    >
      <YaliniStickerLayer
        section="appreciation"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />
      <div className="mb-10 flex flex-col items-center gap-3 text-center sm:mb-14">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          {BIRTHDAY_APPRECIATION.eyebrow}
        </span>
        <h2 className="font-editorial text-3xl font-normal tracking-[0.02em] text-[var(--her-ink-ivory)] sm:text-5xl">
          {BIRTHDAY_APPRECIATION.heading}
        </h2>
        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            onFlowerTap?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
          }}
          aria-label="Bloom floral divider"
          className="mt-1 flex cursor-pointer items-center gap-3 text-[var(--her-accent-rose)] transition-transform hover:scale-105"
        >
          <span className="h-[1px] w-14 bg-gradient-to-r from-transparent to-[var(--her-accent-champagne)]/60" />
          <span aria-hidden="true" className="text-lg">
            ❀
          </span>
          <span className="h-[1px] w-14 bg-gradient-to-l from-transparent to-[var(--her-accent-champagne)]/60" />
        </button>
      </div>

      <div className="space-y-8 sm:space-y-10">
        {BIRTHDAY_APPRECIATION.paragraphs.map((item, idx) => (
          <article
            key={idx}
            className="grid grid-cols-1 gap-2 border-l border-[var(--her-border-muted)] pl-5 sm:grid-cols-[150px_1fr] sm:gap-6 sm:border-l-0 sm:pl-0"
          >
            <div className="sm:pt-1 sm:text-right">
              <span className="font-handwriting text-xl text-[var(--her-accent-peach)] sm:text-2xl">
                {item.note}
              </span>
            </div>
            <p className="font-editorial max-w-[62ch] text-xl leading-[1.7] text-[var(--her-ink-ivory)]/95 sm:text-2xl sm:leading-[1.72]">
              {item.text}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

