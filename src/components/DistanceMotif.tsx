import { STORY_DEDICATION } from '../config/story';

interface DistanceMotifProps {
  readonly compact?: boolean;
}

/**
 * Minimal, restrained two-point geographical motif representing
 * India and Malaysia connected across distance.
 */
export function DistanceMotif({ compact = false }: DistanceMotifProps) {
  return (
    <div
      aria-label={`${STORY_DEDICATION.originCountry} to ${STORY_DEDICATION.destinationCountry}: ${STORY_DEDICATION.connectionCaption}`}
      className={`font-mono-tech flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)] sm:gap-2.5 sm:tracking-[0.2em] ${
        compact ? 'opacity-85' : 'w-full max-w-[16rem] justify-center sm:max-w-xs'
      }`}
    >
      <span>{STORY_DEDICATION.originCountry}</span>
      <span className="relative flex flex-1 items-center" aria-hidden="true">
        <span className="h-1 w-1 rounded-full bg-[var(--her-accent-champagne)]" />
        <span className="h-[1px] min-w-4 flex-1 bg-gradient-to-r from-[var(--her-accent-champagne)]/70 via-[var(--her-ink-ivory)]/30 to-[var(--her-accent-champagne)]/70" />
        <span className="h-1 w-1 rounded-full bg-[var(--her-accent-champagne)]" />
      </span>
      <span>{STORY_DEDICATION.destinationCountry}</span>
    </div>
  );
}

