import { STORY_DEDICATION } from '../config/story';
import { useExperience } from '../state/experienceStore';
import { DistanceMotif } from './DistanceMotif';

/**
 * Non-blocking editorial dedication overlay so Yalini's high-density
 * typographic portrait is immediately visible on load.
 */
export function OpeningPrelude() {
  const {
    state: { hasEnteredExperience },
    enterExperience,
  } = useExperience();

  if (hasEnteredExperience) {
    return null;
  }

  return (
    <section
      aria-label="Opening dedication for Yalini"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex w-full max-w-full flex-col items-center justify-end bg-gradient-to-t from-[#050505]/75 via-[#050505]/30 to-transparent px-4 pt-12 pb-6 text-center sm:px-6 sm:pt-14 sm:pb-8"
    >
      <div className="pointer-events-auto flex w-full max-w-md flex-col items-center gap-3">
        <div className="space-y-1">
          <h1 className="font-editorial text-3xl font-normal tracking-[0.06em] text-[var(--her-ink-ivory)] sm:text-4xl">
            {STORY_DEDICATION.recipientName}
          </h1>
          <p className="font-editorial text-base italic text-[var(--her-accent-champagne)] sm:text-lg">
            And the one I lovingly call {STORY_DEDICATION.nickname}.
          </p>
        </div>

        <DistanceMotif />

        <p className="font-editorial max-w-full px-2 text-sm leading-relaxed text-[var(--her-ink-ivory)]/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] sm:max-w-sm sm:text-base">
          {STORY_DEDICATION.centralLine}
        </p>

        <button
          type="button"
          onClick={enterExperience}
          aria-label="Enter experience for Yalini"
          className="font-mono-tech mt-1 cursor-pointer border border-[var(--her-accent-champagne)]/75 bg-[#050505]/80 px-7 py-2 text-[10px] uppercase tracking-[0.26em] text-[var(--her-ink-ivory)] backdrop-blur-sm transition-colors hover:border-[var(--her-accent-champagne)] hover:bg-[var(--her-accent-champagne)]/20"
        >
          Begin Memories
        </button>
      </div>
    </section>
  );
}
