import type { FinalLetterConfig, RevealSnapshot } from '../types/reveal';
import { DistanceMotif } from './DistanceMotif';

interface LetterPresentationProps {
  readonly letter: FinalLetterConfig;
  readonly snapshot: RevealSnapshot;
  readonly onRevealAll: () => void;
  readonly onReplay: () => void;
  readonly onReturnToMemories: () => void;
}

export function LetterPresentation({
  letter,
  snapshot,
  onRevealAll,
  onReplay,
  onReturnToMemories,
}: LetterPresentationProps) {
  const showLetter =
    snapshot.phase === 'LETTER_INTRODUCTION' ||
    snapshot.phase === 'LETTER_REVEAL' ||
    snapshot.phase === 'COMPLETE';

  return (
    <section
      aria-label="Final reveal letter"
      className="pointer-events-auto relative z-30 mx-auto my-auto flex w-full max-w-xl flex-col gap-5 border border-[var(--her-border-muted)] bg-[#050505]/82 p-6 text-[var(--her-ink-ivory)] backdrop-blur-md sm:p-10"
    >
      <div aria-live="polite" className="sr-only">
        Reveal phase: {snapshot.phase.toLowerCase().replace(/_/g, ' ')}
      </div>

      {!showLetter ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
            {snapshot.phase === 'PREPARING'
              ? 'Gathering memories for Yalini'
              : 'Reconstructing Kutti’s portrait'}
          </p>
          <p className="font-editorial text-lg italic text-[var(--her-ink-secondary)]">
            Hold a moment…
          </p>
          <button
            type="button"
            onClick={onRevealAll}
            className="font-mono-tech mt-2 cursor-pointer border border-[var(--her-border-muted)] px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)] transition-colors hover:border-[var(--her-border-strong)] hover:text-[var(--her-ink-ivory)]"
          >
            Reveal Letter
          </button>
        </div>
      ) : (
        <article className="space-y-4">
          <p className="font-editorial text-xl italic text-[var(--her-accent-champagne)] sm:text-2xl">
            {letter.openingLine}
          </p>

          <div className="space-y-3.5">
            {letter.paragraphs.map((paragraph, index) => {
              const visible = index < snapshot.revealedCount;
              return (
                <p
                  key={index}
                  className={`font-editorial text-base leading-relaxed transition-opacity duration-700 sm:text-lg ${
                    visible
                      ? 'opacity-100 text-[var(--her-ink-ivory)]'
                      : 'pointer-events-none opacity-0'
                  }`}
                  aria-hidden={!visible}
                >
                  {paragraph}
                </p>
              );
            })}
          </div>

          {snapshot.allRevealed && (
            <footer className="space-y-1 pt-2">
              <p className="font-editorial text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
                {letter.closingLine}
              </p>
              {letter.signature && (
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
                  {letter.signature}
                </p>
              )}
              {letter.finalNote && (
                <div className="pt-3">
                  <DistanceMotif compact />
                </div>
              )}
            </footer>
          )}
        </article>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--her-border-muted)] pt-4">
        <div className="flex flex-wrap items-center gap-2">
          {!snapshot.allRevealed && showLetter && (
            <button
              type="button"
              onClick={onRevealAll}
              className="font-mono-tech cursor-pointer border border-[var(--her-accent-champagne)]/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-accent-champagne)] transition-colors hover:bg-[var(--her-accent-champagne)]/15"
            >
              Reveal All
            </button>
          )}
          <button
            type="button"
            onClick={onReplay}
            className="font-mono-tech cursor-pointer border border-[var(--her-border-muted)] px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)] transition-colors hover:border-[var(--her-border-strong)] hover:text-[var(--her-ink-ivory)]"
          >
            Replay
          </button>
        </div>

        <button
          type="button"
          onClick={onReturnToMemories}
          className="font-mono-tech cursor-pointer border border-[var(--her-border-muted)] px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-ivory)] transition-colors hover:border-[var(--her-border-strong)]"
        >
          Return to Memories
        </button>
      </div>
    </section>
  );
}

