import { useState } from 'react';
import { VIRTUAL_HUG_CONTENT } from '../config/loveExpansion';

export interface VirtualHugProps {
  readonly onHug?: (x: number, y: number) => void;
}

/**
 * "Sending You a Hug" — Interactive glowing heart with gentle circular waves,
 * petals, floating hearts, and keyboard/touch/mouse support.
 */
export function VirtualHug({ onHug }: VirtualHugProps) {
  const [hugged, setHugged] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);

  const handleHug = (x?: number, y?: number) => {
    setHugged(true);
    setPulseCount((c) => c + 1);
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([35, 45, 55]);
    }
    onHug?.(
      x ?? (typeof window !== 'undefined' ? window.innerWidth * 0.5 : 400),
      y ?? (typeof window !== 'undefined' ? window.innerHeight * 0.5 : 300),
    );
  };

  return (
    <section
      id="virtual-hug"
      aria-label={VIRTUAL_HUG_CONTENT.heading}
      className="mx-auto w-full max-w-2xl px-5 py-14 text-center sm:px-8 sm:py-20"
    >
      <div className="rounded-2xl border border-[var(--her-border-muted)] bg-gradient-to-b from-[#291722]/95 to-[#1b1016]/95 px-6 py-10 sm:px-10">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Always Here
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-4xl">
          {VIRTUAL_HUG_CONTENT.heading}
        </h2>

        <div className="relative my-8 flex items-center justify-center">
          {hugged && (
            <span
              key={pulseCount}
              aria-hidden="true"
              className="pointer-events-none absolute h-32 w-32 animate-ping rounded-full border border-[var(--her-accent-rose)]/45"
            />
          )}

          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              handleHug(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
            }}
            aria-pressed={hugged}
            aria-label={VIRTUAL_HUG_CONTENT.buttonLabel}
            className={`relative z-10 flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border border-[var(--her-accent-rose)]/70 bg-[#e88ca5]/25 text-4xl text-[var(--her-accent-blush)] shadow-[0_0_36px_rgba(232,140,165,0.4)] transition-transform duration-500 ${
              hugged ? 'scale-110' : 'hover:scale-105'
            }`}
          >
            ♥
          </button>
        </div>

        <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)]">
          {VIRTUAL_HUG_CONTENT.buttonLabel}
        </p>

        {hugged && (
          <p
            role="status"
            aria-live="polite"
            className="font-editorial mx-auto mt-5 max-w-lg text-2xl italic text-[var(--her-ink-ivory)]"
          >
            {VIRTUAL_HUG_CONTENT.message}
          </p>
        )}
      </div>
    </section>
  );
}

