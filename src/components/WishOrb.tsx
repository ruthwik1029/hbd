import { useState } from 'react';
import { WISH_ORB_CONTENT } from '../config/loveExpansion';

export interface WishOrbProps {
  readonly onWishSubmit?: (x: number, y: number) => void;
}

/**
 * "Make One More Wish" — Private, session-only birthday wish orb with zero
 * network transmission or persistence.
 */
export function WishOrb({ onWishSubmit }: WishOrbProps) {
  const [expanded, setExpanded] = useState(false);
  const [wishText, setWishText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!wishText.trim()) return;
    setSubmitted(true);
    const rect = e.currentTarget.getBoundingClientRect();
    onWishSubmit?.(rect.left + rect.width * 0.5, rect.top);
  };

  return (
    <section
      id="make-one-more-wish"
      aria-label={WISH_ORB_CONTENT.heading}
      className="mx-auto w-full max-w-2xl px-5 py-14 text-center sm:px-8 sm:py-20"
    >
      <div className="rounded-2xl border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/95 px-6 py-10 sm:px-10">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Private Wish
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-4xl">
          {WISH_ORB_CONTENT.heading}
        </h2>

        <div className="my-7 flex justify-center">
          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onWishSubmit?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
              setExpanded(true);
            }}
            aria-expanded={expanded}
            aria-label="Tap glowing wish orb"
            className={`relative flex cursor-pointer items-center justify-center rounded-full border border-[var(--her-accent-champagne)]/70 transition-all duration-500 ${
              expanded ? 'h-24 w-24 scale-105' : 'h-20 w-20 hover:scale-105'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(252,247,242,0.92) 0%, rgba(229,201,155,0.65) 45%, rgba(232,140,165,0.35) 100%)',
              boxShadow: '0 0 42px rgba(229, 201, 155, 0.45)',
            }}
          >
            <span aria-hidden="true" className="text-2xl text-[#4d1b30]">
              ✦
            </span>
          </button>
        </div>

        {expanded && !submitted && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <label
              htmlFor="kutti-private-wish"
              className="font-editorial block text-lg italic text-[var(--her-ink-ivory)] sm:text-xl"
            >
              {WISH_ORB_CONTENT.prompt}
            </label>
            <textarea
              id="kutti-private-wish"
              rows={3}
              value={wishText}
              onChange={(e) => setWishText(e.target.value)}
              placeholder={WISH_ORB_CONTENT.placeholder}
              className="font-editorial w-full rounded-xl border border-[var(--her-border-muted)] bg-[var(--her-bg-void)]/80 px-4 py-3 text-base text-[var(--her-ink-ivory)] placeholder:text-[var(--her-ink-subtle)]"
            />
            <div className="flex flex-col items-center gap-2">
              <button
                type="submit"
                disabled={!wishText.trim()}
                className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/75 bg-[#e88ca5]/25 px-6 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[var(--her-ink-ivory)] hover:bg-[#e88ca5]/40 disabled:opacity-40"
              >
                {WISH_ORB_CONTENT.submitLabel}
              </button>
              <span className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[var(--her-ink-subtle)]">
                {WISH_ORB_CONTENT.privacyNote}
              </span>
            </div>
          </form>
        )}

        {submitted && (
          <div role="status" aria-live="polite" className="space-y-3">
            <p className="font-editorial text-2xl italic text-[var(--her-accent-blush)]">
              {WISH_ORB_CONTENT.confirmation}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(wishText);
                  setCopied(true);
                }}
                className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/60 px-4 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[var(--her-accent-champagne)]"
              >
                {copied ? 'Copied ♥' : 'Copy Wish'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setWishText('');
                  setSubmitted(false);
                  setCopied(false);
                }}
                className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-4 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
              >
                Make Another Wish
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

