import { useEffect, useState } from 'react';
import { BIRTHDAY_LETTER_UI } from '../config/birthday';
import { FINAL_LETTER_CONTENT } from '../config/finalLetter';
import { useExperience } from '../state/experienceStore';
import { YaliniStickerLayer } from './YaliniStickerLayer';

export interface BirthdayLetterProps {
  readonly onLetterOpen?: (x: number, y: number) => void;
  readonly onContinueToFinale?: () => void;
  readonly onDiscover?: (id: string, x: number, y: number) => void;
}

/**
 * Envelope-style Birthday Letter preserving FINAL_LETTER_CONTENT in warm ivory
 * paper styling with rising translucent hearts behind the unfolded letter.
 */
export function BirthdayLetter({
  onLetterOpen,
  onContinueToFinale,
  onDiscover,
}: BirthdayLetterProps) {
  const { reducedMotion } = useExperience();
  const [opened, setOpened] = useState(false);
  const [visibleCount, setVisibleCount] = useState(0);

  const totalParagraphs = FINAL_LETTER_CONTENT.paragraphs.length;

  useEffect(() => {
    if (!opened) {
      setVisibleCount(0);
      return;
    }
    if (reducedMotion) {
      setVisibleCount(totalParagraphs);
      return;
    }

    setVisibleCount(1);
    const timers: number[] = [];
    for (let i = 2; i <= totalParagraphs; i++) {
      timers.push(window.setTimeout(() => setVisibleCount(i), (i - 1) * 550));
    }
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [opened, reducedMotion, totalParagraphs]);

  const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    onLetterOpen?.(cx, rect.top);
    onDiscover?.('disc-letter', cx, rect.top);
    setOpened(true);
  };

  const handleReplay = () => {
    setOpened(false);
    window.setTimeout(() => setOpened(true), 60);
  };

  return (
    <section
      id="birthday-letter"
      aria-label="Birthday letter for Yalini"
      className="relative mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer section="letter" reducedMotion={reducedMotion} />
      {!opened ? (
        <div className="relative overflow-hidden rounded-2xl border border-[var(--her-accent-champagne)]/45 bg-gradient-to-b from-[#2b1a23] to-[#1d1218] px-6 py-12 text-center shadow-[0_20px_60px_rgba(0,0,0,0.4)] sm:px-12">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--her-accent-rose)]/60 bg-[#e88ca5]/20 text-2xl text-[var(--her-accent-rose)] shadow-[0_0_24px_rgba(232,140,165,0.35)]">
            ♥
          </div>
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
            {BIRTHDAY_LETTER_UI.envelopeEyebrow}
          </span>
          <h2 className="font-editorial mt-3 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-4xl">
            {BIRTHDAY_LETTER_UI.envelopeTitle}
          </h2>
          <button
            type="button"
            onClick={handleOpen}
            className="font-mono-tech mt-7 cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/75 bg-[#e88ca5]/25 px-7 py-3 text-xs uppercase tracking-[0.2em] text-[var(--her-ink-ivory)] transition-all hover:scale-[1.02] hover:bg-[#e88ca5]/40"
          >
            {BIRTHDAY_LETTER_UI.openButton}
          </button>
        </div>
      ) : (
        <article className="her-paper-texture relative overflow-hidden rounded-2xl border border-[#e5c99b]/70 px-6 py-9 text-[var(--her-paper-ink)] shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:px-12 sm:py-12">
          {/* Gentle rising hearts behind the letter */}
          {!reducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden opacity-20">
              <span className="animate-heart-float absolute bottom-4 left-[12%] text-lg text-[#d46a87]">♥</span>
              <span className="animate-heart-float absolute bottom-6 right-[16%] text-base text-[#c59b6d]" style={{ animationDelay: '1.2s' }}>♥</span>
              <span className="animate-heart-float absolute bottom-2 left-[52%] text-sm text-[#d46a87]" style={{ animationDelay: '2.1s' }}>♥</span>
            </div>
          )}

          <div className="relative z-10 space-y-5">
            <div className="flex items-center justify-between border-b border-[#6e2541]/15 pb-3">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#6e2541]/75">
                {FINAL_LETTER_CONTENT.finalNote}
              </span>
              <span aria-hidden="true" className="text-sm text-[#c75d7c]">
                ✿
              </span>
            </div>

            <p className="font-editorial text-2xl font-medium italic text-[#4d1b30] sm:text-3xl">
              {FINAL_LETTER_CONTENT.openingLine}
            </p>

            <div className="space-y-4">
              {FINAL_LETTER_CONTENT.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={`font-editorial text-lg leading-[1.75] text-[#341c27] transition-all duration-700 sm:text-xl ${
                    index < visibleCount
                      ? 'translate-y-0 opacity-100'
                      : 'pointer-events-none translate-y-2 opacity-0'
                  }`}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div
              className={`border-t border-[#6e2541]/15 pt-5 transition-opacity duration-700 ${
                visibleCount >= totalParagraphs ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <p className="font-editorial text-lg italic text-[#4d1b30]">
                {FINAL_LETTER_CONTENT.closingLine}
              </p>
              <p className="font-handwriting mt-1 text-3xl text-[#8d2f52]">
                {FINAL_LETTER_CONTENT.signature}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4">
              <div className="flex flex-wrap gap-2">
                {visibleCount < totalParagraphs && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount(totalParagraphs)}
                    className="font-mono-tech cursor-pointer rounded-full border border-[#6e2541]/30 px-4 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#4d1b30] hover:bg-[#6e2541]/10"
                  >
                    {BIRTHDAY_LETTER_UI.readFullButton}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReplay}
                  className="font-mono-tech cursor-pointer rounded-full border border-[#6e2541]/30 px-4 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#4d1b30] hover:bg-[#6e2541]/10"
                >
                  {BIRTHDAY_LETTER_UI.replayButton}
                </button>
                <button
                  type="button"
                  onClick={() => setOpened(false)}
                  className="font-mono-tech cursor-pointer rounded-full border border-[#6e2541]/30 px-4 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#4d1b30] hover:bg-[#6e2541]/10"
                >
                  {BIRTHDAY_LETTER_UI.closeButton}
                </button>
              </div>

              {onContinueToFinale && (
                <button
                  type="button"
                  onClick={onContinueToFinale}
                  className="font-mono-tech cursor-pointer rounded-full bg-[#6e2541] px-5 py-2 text-[10px] uppercase tracking-[0.16em] text-[#fcf7f2] transition-colors hover:bg-[#8a3153]"
                >
                  {BIRTHDAY_LETTER_UI.continueButton}
                </button>
              )}
            </div>
          </div>
        </article>
      )}
    </section>
  );
}

