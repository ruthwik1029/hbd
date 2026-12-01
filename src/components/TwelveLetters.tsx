import { useEffect, useState } from 'react';
import { TWELVE_LETTERS, type LittleLetterItem } from '../config/loveExpansion';
import { getStickerCollectionByIds } from '../config/yaliniStickers';
import type { PortraitId } from '../types/experience';
import { PhotoBurstReveal } from './PhotoBurstReveal';
import { YaliniStickerLayer } from './YaliniStickerLayer';

const LETTER_STICKER_MAP: Record<string, string> = {
  'letter-01': 'st-11',
  'letter-02': 'st-13',
  'letter-03': 'st-25',
  'letter-04': 'st-18',
  'letter-05': 'st-19',
  'letter-06': 'st-22',
  'letter-07': 'st-16',
  'letter-08': 'st-15',
  'letter-09': 'st-27',
  'letter-10': 'st-28',
  'letter-11': 'st-12',
  'letter-12': 'st-30',
};

export interface TwelveLettersProps {
  readonly onLetterOpen?: (x: number, y: number) => void;
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

/**
 * "Twelve Little Letters, Just for You" — Twelve sealed envelopes with unique
 * stamps, wax seals, unfolding paper, emerging Yalini photo stickers, and replay.
 */
export function TwelveLetters({
  onLetterOpen,
  reducedMotion = false,
  onInspectSticker,
}: TwelveLettersProps) {
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [activeLetter, setActiveLetter] = useState<LittleLetterItem | null>(null);
  const [unfolded, setUnfolded] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  useEffect(() => {
    if (!activeLetter) {
      setUnfolded(false);
      return;
    }
    if (reducedMotion) {
      setUnfolded(true);
    } else {
      setUnfolded(false);
      const t = window.setTimeout(() => setUnfolded(true), 40);
      return () => window.clearTimeout(t);
    }
  }, [activeLetter, replayNonce, reducedMotion]);

  useEffect(() => {
    if (!activeLetter) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveLetter(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLetter]);

  const handleOpen = (letter: LittleLetterItem, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onLetterOpen?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.4);
    setActiveLetter(letter);
    setReplayNonce((n) => n + 1);
    setOpenedIds((prev) => (prev.includes(letter.id) ? prev : [...prev, letter.id]));
  };

  const activeSticker = activeLetter
    ? getStickerCollectionByIds([LETTER_STICKER_MAP[activeLetter.id] ?? 'st-18'])[0]
    : undefined;

  return (
    <section
      id="twelve-letters"
      aria-label={TWELVE_LETTERS.heading}
      className="relative mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer
        section="open-when"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />
      <div className="mb-8 text-center sm:mb-10">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Sealed Envelopes · {openedIds.length} / {TWELVE_LETTERS.letters.length} Opened
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          {TWELVE_LETTERS.heading}
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
          {TWELVE_LETTERS.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {TWELVE_LETTERS.letters.map((letter) => {
          const isOpened = openedIds.includes(letter.id);
          return (
            <button
              key={letter.id}
              type="button"
              onClick={(e) => handleOpen(letter, e)}
              className={`group relative flex min-h-[144px] cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-all duration-300 hover:-translate-y-1 ${
                isOpened
                  ? 'border-[var(--her-accent-champagne)]/55 bg-[#291a22]'
                  : 'border-[var(--her-border-muted)] bg-[#21141b] hover:border-[var(--her-accent-rose)]/65'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech rounded border border-white/15 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
                  {letter.stamp}
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs text-[#140c11] shadow-sm transition-transform group-hover:scale-110"
                  style={{ backgroundColor: letter.sealColor }}
                >
                  ♥
                </span>
              </div>

              <p className="font-editorial my-3 text-lg leading-snug text-[var(--her-ink-ivory)]">
                {letter.label}
              </p>

              <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.14em]">
                <span className="text-[var(--her-accent-blush)]">
                  {isOpened ? 'Opened ♥' : 'Tap to open'}
                </span>
                <span aria-hidden="true" className="text-[var(--her-accent-champagne)]">
                  ✉
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {openedIds.length >= 4 && (
        <div className="mt-8">
          <PhotoBurstReveal
            active
            preset="memory"
            stickerIds={['st-11', 'st-13', 'st-21', 'st-29']}
            title="A Little Envelope Collection"
            note="Whenever you need a reminder, Kutti, these envelopes are always waiting right here for you."
            reducedMotion={reducedMotion}
            onInspectPhoto={onInspectSticker}
          />
        </div>
      )}

      {activeLetter && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLetter.label}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div
            style={{
              transform: unfolded ? 'scale(1) translateY(0)' : 'scale(0.92) translateY(12px)',
              opacity: unfolded ? 1 : 0.4,
              transition: reducedMotion ? 'none' : 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease',
            }}
            className="her-paper-texture relative w-full max-w-lg rounded-2xl border border-[#e5c99b] p-6 text-[var(--her-paper-ink)] shadow-2xl sm:p-8"
          >
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#6e2541]/15 pb-2.5">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#6e2541]/75">
                {activeLetter.stamp}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReplayNonce((n) => n + 1)}
                  className="font-mono-tech cursor-pointer rounded-full border border-[#6e2541]/25 px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-[#6e2541] hover:bg-[#6e2541]/10"
                >
                  Replay
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLetter(null)}
                  aria-label="Close little letter"
                  className="font-mono-tech cursor-pointer rounded-full border border-[#6e2541]/30 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#4d1b30] hover:bg-[#6e2541]/10"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex-1">
                <h3 className="font-editorial text-2xl font-medium italic text-[#4d1b30]">
                  {activeLetter.label}
                </h3>
                <p className="font-editorial mt-4 text-lg leading-relaxed text-[#341c27] sm:text-xl">
                  {activeLetter.message}
                </p>
                <p className="font-handwriting mt-5 text-2xl text-[#8d2f52]">
                  Always for you, Kutti ♥
                </p>
              </div>

              {activeSticker && (
                <button
                  type="button"
                  onClick={() => onInspectSticker?.(activeSticker.portraitId, activeSticker.label)}
                  aria-label={`Inspect letter sticker: ${activeSticker.label}`}
                  className="mx-auto w-24 shrink-0 cursor-pointer transition-transform duration-300 hover:scale-105 sm:mx-0"
                >
                  <img
                    src={activeSticker.assetPath}
                    alt={activeSticker.label}
                    className="h-auto w-full object-contain drop-shadow-md"
                  />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
