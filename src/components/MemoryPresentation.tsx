import { useMemoryNavigation } from '../hooks/useMemoryNavigation';

export function MemoryPresentation() {
  const {
    activeMemory,
    activeIndex,
    total,
    hasPrev,
    hasNext,
    arrivedAtFinal,
    phase07HandoffReady,
    transitionStatus,
    nextMemory,
    prevMemory,
    triggerPhase07Handoff,
  } = useMemoryNavigation();

  const code = String(activeIndex + 1).padStart(2, '0');
  const totalCode = String(total).padStart(2, '0');

  return (
    <div className="pointer-events-auto flex flex-wrap items-end justify-between gap-3">
      <div className="max-w-md">
        <div className="font-mono-tech flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[var(--her-accent-champagne)]/85">
          <span>
            Memory {code} of {totalCode}
          </span>
          {activeMemory.dateLabel && (
            <span className="text-[var(--her-ink-secondary)]">
              · {activeMemory.dateLabel}
            </span>
          )}
          {transitionStatus === 'transitioning' && (
            <span className="text-[var(--her-ink-secondary)]">· Shifting</span>
          )}
        </div>
        <h2 className="font-editorial mt-0.5 text-2xl font-normal tracking-[0.02em] text-[var(--her-ink-ivory)] sm:text-3xl">
          {activeMemory.title}
        </h2>
        {activeMemory.caption && (
          <p className="font-editorial text-sm italic text-[var(--her-ink-secondary)] sm:text-base">
            {activeMemory.caption}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={prevMemory}
          disabled={!hasPrev}
          aria-label="Previous memory"
          className="font-mono-tech cursor-pointer border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/85 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-ivory)] transition-colors hover:border-[var(--her-border-strong)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          Prev
        </button>
        <button
          type="button"
          onClick={nextMemory}
          disabled={!hasNext}
          aria-label="Next memory"
          className="font-mono-tech cursor-pointer border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/85 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-ivory)] transition-colors hover:border-[var(--her-border-strong)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          Next
        </button>

        {arrivedAtFinal && (
          <button
            type="button"
            onClick={triggerPhase07Handoff}
            aria-pressed={phase07HandoffReady}
            className="font-mono-tech cursor-pointer border border-[var(--her-accent-champagne)]/70 bg-[var(--her-accent-champagne)]/10 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-accent-champagne)] transition-colors hover:bg-[var(--her-accent-champagne)]/20"
          >
            {phase07HandoffReady ? 'Reveal Ready' : 'Final Reveal'}
          </button>
        )}
      </div>
    </div>
  );
}

