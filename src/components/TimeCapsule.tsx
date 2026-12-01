import { useEffect, useState } from 'react';
import { TIME_CAPSULE_CONFIG } from '../config/universeConfig';

const STORAGE_KEY = 'her-exe-time-capsule-note';

/**
 * "A Letter From Today" — 18th Birthday Time Capsule dated 1 December 2026
 * with local keepsake saving, optional 19th-birthday preview, and .txt export.
 */
export function TimeCapsule() {
  const [sealedOpen, setSealedOpen] = useState(false);
  const [showFutureNote, setShowFutureNote] = useState(false);
  const [personalNote, setPersonalNote] = useState(() => {
    if (typeof window === 'undefined') return '';
    try {
      return window.localStorage.getItem(STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, personalNote);
    } catch {
      // Ignore storage quota errors
    }
  }, [personalNote]);

  const handleExport = () => {
    const lines = [
      'HER.exe — Birthday Time Capsule',
      TIME_CAPSULE_CONFIG.birthdayDateLabel,
      '',
      TIME_CAPSULE_CONFIG.todayMessageHeading,
      TIME_CAPSULE_CONFIG.todayMessage,
      '',
      `${TIME_CAPSULE_CONFIG.nineteenthHeading} (${TIME_CAPSULE_CONFIG.nineteenthUnlockDateLabel})`,
      TIME_CAPSULE_CONFIG.nineteenthNote,
      personalNote.trim() ? `\nYour Note From Today:\n${personalNote.trim()}` : '',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'yalini-18th-birthday-time-capsule.txt';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section
      id="time-capsule"
      aria-label={TIME_CAPSULE_CONFIG.heading}
      className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <div className="mb-8 text-center">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          {TIME_CAPSULE_CONFIG.birthdayDateLabel}
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          {TIME_CAPSULE_CONFIG.heading}
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)]">
          {TIME_CAPSULE_CONFIG.subtitle}
        </p>
      </div>

      {!sealedOpen ? (
        <div className="rounded-2xl border border-[var(--her-accent-champagne)]/45 bg-[var(--her-bg-surface)]/95 px-6 py-10 text-center">
          <p className="font-editorial text-2xl italic text-[var(--her-ink-ivory)]">
            Sealed on {TIME_CAPSULE_CONFIG.birthdayDateLabel}
          </p>
          <button
            type="button"
            onClick={() => setSealedOpen(true)}
            className="font-mono-tech mt-6 cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/75 bg-[#e5c99b]/20 px-6 py-2.5 text-xs uppercase tracking-[0.18em] text-[var(--her-ink-ivory)] hover:bg-[#e5c99b]/35"
          >
            Open Time Capsule
          </button>
        </div>
      ) : (
        <div className="space-y-6 rounded-2xl border border-[var(--her-accent-champagne)]/50 bg-[var(--her-bg-surface)]/95 p-6 sm:p-8">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
              {TIME_CAPSULE_CONFIG.todayMessageHeading}
            </p>
            <p className="font-editorial mt-2 text-lg leading-relaxed text-[var(--her-ink-ivory)] sm:text-xl">
              {TIME_CAPSULE_CONFIG.todayMessage}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--her-border-muted)] bg-[var(--her-bg-void)]/65 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--her-accent-blush)]">
                {TIME_CAPSULE_CONFIG.nineteenthHeading} · {TIME_CAPSULE_CONFIG.nineteenthUnlockDateLabel}
              </span>
              <button
                type="button"
                onClick={() => setShowFutureNote((v) => !v)}
                className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-3 py-1 text-[9px] uppercase tracking-[0.14em] text-[var(--her-ink-ivory)]"
              >
                {showFutureNote ? 'Hide 19th Note' : 'Peek 19th Birthday Note'}
              </button>
            </div>
            {showFutureNote && (
              <p className="font-editorial mt-3 text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
                {TIME_CAPSULE_CONFIG.nineteenthNote}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="time-capsule-note"
              className="font-mono-tech block text-[10px] uppercase tracking-[0.16em] text-[var(--her-accent-champagne)]"
            >
              Add a note from your 18-year-old self (saved locally)
            </label>
            <textarea
              id="time-capsule-note"
              rows={3}
              value={personalNote}
              onChange={(e) => {
                setPersonalNote(e.target.value);
                setSavedNotice(true);
              }}
              placeholder="Write something you want to remember…"
              className="font-editorial w-full rounded-xl border border-[var(--her-border-muted)] bg-[var(--her-bg-void)]/80 px-4 py-3 text-base text-[var(--her-ink-ivory)]"
            />
            {savedNotice && (
              <p className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[var(--her-accent-sage)]">
                Saved locally in this browser
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--her-border-muted)] pt-4">
            <button
              type="button"
              onClick={handleExport}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/70 bg-[#e5c99b]/20 px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-ivory)]"
            >
              Save Keepsake (.txt)
            </button>
            <p className="font-editorial text-xs italic text-[var(--her-ink-subtle)]">
              {TIME_CAPSULE_CONFIG.limitationNote}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

