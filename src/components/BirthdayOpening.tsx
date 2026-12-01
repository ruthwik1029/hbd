import { BIRTHDAY_OPENING } from '../config/birthday';
import { STORY_DEDICATION } from '../config/story';
import { useExperience } from '../state/experienceStore';
import { DistanceMotif } from './DistanceMotif';

export interface BirthdayOpeningProps {
  readonly onBloom?: (x: number, y: number) => void;
}

/**
 * Romantic birthday opening experience for Yalini (Kutti) with warm
 * evening-garden glow, responsive mobile sizing, and a discreet skip option.
 */
export function BirthdayOpening({ onBloom }: BirthdayOpeningProps) {
  const {
    state: { hasEnteredExperience },
    enterExperience,
  } = useExperience();

  if (hasEnteredExperience) {
    return null;
  }

  const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onBloom?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
    enterExperience();
  };

  return (
    <section
      aria-label="Opening dedication for Yalini"
      className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-x-hidden overflow-y-auto px-3 py-6 text-center sm:px-5 sm:py-10"
      style={{
        background:
          'radial-gradient(circle at 50% 28%, rgba(232, 140, 165, 0.24) 0%, rgba(229, 201, 155, 0.12) 34%, rgba(28, 18, 24, 0.94) 76%, #140c11 100%)',
      }}
    >
      <div className="relative mx-auto flex w-full max-w-[calc(100vw-24px)] flex-col items-center gap-4 rounded-2xl border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/85 px-4 py-7 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-sm sm:max-w-xl sm:gap-5 sm:px-10 sm:py-11">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[var(--her-accent-champagne)] sm:tracking-[0.26em]">
          {BIRTHDAY_OPENING.eyebrow}
        </span>

        <p className="font-handwriting text-3xl text-[var(--her-accent-blush)] sm:text-4xl">
          {BIRTHDAY_OPENING.line1}
        </p>

        <p className="font-editorial max-w-md text-base leading-relaxed text-[var(--her-ink-ivory)]/90 sm:text-xl">
          {BIRTHDAY_OPENING.line2}
        </p>

        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl font-medium tracking-[0.02em] text-[var(--her-ink-ivory)] sm:text-5xl">
            {BIRTHDAY_OPENING.title}
          </h1>
          <p className="font-editorial text-sm italic text-[var(--her-accent-champagne)] sm:text-lg">
            And the one I lovingly call {STORY_DEDICATION.nickname}.
          </p>
        </div>

        <DistanceMotif />

        <p className="font-editorial max-w-md text-sm leading-relaxed text-[var(--her-ink-secondary)] sm:text-base">
          {BIRTHDAY_OPENING.supporting}
        </p>

        <div className="mt-1 flex w-full flex-col items-center gap-3">
          <button
            type="button"
            onClick={handleOpen}
            aria-label="Enter experience for Yalini"
            className="font-mono-tech max-w-full cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/75 bg-gradient-to-r from-[#e88ca5]/25 via-[#e5c99b]/25 to-[#f6b89e]/25 px-5 py-2.5 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-ivory)] shadow-[0_0_28px_rgba(232,140,165,0.22)] transition-all hover:scale-[1.02] hover:border-[var(--her-accent-rose)] hover:bg-[#e88ca5]/35 sm:px-7 sm:py-3 sm:text-xs sm:tracking-[0.2em]"
          >
            {BIRTHDAY_OPENING.ctaLabel}
          </button>

          <button
            type="button"
            onClick={enterExperience}
            className="font-mono-tech cursor-pointer text-[10px] uppercase tracking-[0.18em] text-[var(--her-ink-subtle)] underline-offset-4 transition-colors hover:text-[var(--her-ink-ivory)] hover:underline"
          >
            {BIRTHDAY_OPENING.skipLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
