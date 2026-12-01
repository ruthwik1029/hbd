import { useState } from 'react';
import {
  DISCOVERY_COMPLETION_MESSAGE,
  HIDDEN_DISCOVERIES,
  LITTLE_WORLD_SECTIONS,
} from '../config/loveExpansion';

export interface LittleWorldNavProps {
  readonly discoveredIds: readonly string[];
}

/**
 * Compact, touch-friendly floating "Little Surprises" index & discovery tracker
 * so Yalini can jump to any interactive world section or check her discoveries.
 */
export function LittleWorldNav({ discoveredIds }: LittleWorldNavProps) {
  const [open, setOpen] = useState(false);
  const count = discoveredIds.length;
  const total = HIDDEN_DISCOVERIES.length;
  const allFound = count >= total;

  const handleJump = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="fixed right-3 bottom-3 z-40 sm:right-5 sm:bottom-5">
      {open && (
        <nav
          aria-label="Explore Your Little World"
          className="mb-2.5 w-[min(320px,calc(100vw-24px))] rounded-2xl border border-[var(--her-accent-champagne)]/45 bg-[var(--her-bg-surface)]/95 p-4 shadow-[0_18px_50px_rgba(0,0,0,0.6)] backdrop-blur-md"
        >
          <div className="mb-3 flex items-center justify-between border-b border-[var(--her-border-muted)] pb-2">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
                Explore Your Little World
              </p>
              <p className="font-editorial text-xs italic text-[var(--her-ink-secondary)]">
                {count} of {total} little surprises discovered
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Little Surprises menu"
              className="font-mono-tech cursor-pointer px-2 py-1 text-[10px] uppercase text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
            >
              Close
            </button>
          </div>

          {allFound && (
            <p className="font-editorial mb-3 rounded-lg border border-[var(--her-accent-rose)]/40 bg-[#e88ca5]/15 p-2.5 text-sm italic text-[var(--her-accent-blush)]">
              {DISCOVERY_COMPLETION_MESSAGE}
            </p>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            {LITTLE_WORLD_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleJump(sec.id)}
                className="font-mono-tech cursor-pointer rounded-lg border border-[var(--her-border-muted)] bg-[var(--her-bg-void)]/70 px-2.5 py-2 text-left text-[9px] uppercase tracking-[0.1em] text-[var(--her-ink-ivory)] transition-colors hover:border-[var(--her-accent-rose)] hover:text-[var(--her-accent-blush)]"
              >
                {sec.label}
              </button>
            ))}
          </div>
        </nav>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Little Surprises navigation"
        className="font-mono-tech flex cursor-pointer items-center gap-2 rounded-full border border-[var(--her-accent-champagne)]/65 bg-[var(--her-bg-surface)]/95 px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-ivory)] shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-sm transition-transform hover:scale-[1.03]"
      >
        <span aria-hidden="true" className="text-[var(--her-accent-rose)]">
          ✿
        </span>
        <span>Little Surprises</span>
        <span className="rounded-full bg-[#e88ca5]/25 px-2 py-0.5 text-[9px] text-[var(--her-accent-blush)]">
          {count}/{total}
        </span>
      </button>
    </div>
  );
}

