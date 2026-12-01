import { useState } from 'react';
import { GIFT_ROOM_CONTENT, type GiftBoxItem } from '../config/loveExpansion';
import { getPortraitById } from '../config/portraits';
import type { PortraitId } from '../types/experience';
import { FlowerArtwork } from './FlowerArtwork';
import { PhotoBurstReveal, type PhotoBurstPreset } from './PhotoBurstReveal';
import { YaliniStickerLayer } from './YaliniStickerLayer';

export interface LittleGiftRoomProps {
  readonly onGiftOpen?: (x: number, y: number) => void;
  readonly onDiscover?: (id: string, x: number, y: number) => void;
  readonly discoveredIds?: readonly string[];
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

const GIFT_REVEAL_META: Record<
  GiftBoxItem['kind'],
  { preset: PhotoBurstPreset; stickers: readonly string[]; secretNote: string }
> = {
  flower: {
    preset: 'gentle',
    stickers: ['st-01', 'st-16', 'st-25'],
    secretNote: 'Unwrapped with rose petals: you deserve fresh flowers on ordinary days too.',
  },
  compliment: {
    preset: 'romantic',
    stickers: ['st-06', 'st-13', 'st-22'],
    secretNote: 'Ribbon untied: your kindness and warmth leave every room softer.',
  },
  hug: {
    preset: 'gentle',
    stickers: ['st-03', 'st-15', 'st-26'],
    secretNote: 'Held warm across the ocean: a hug that waits for you whenever you need it.',
  },
  memory: {
    preset: 'memory',
    stickers: ['st-05', 'st-19', 'st-20'],
    secretNote: 'A framed memory tucked in gold tissue paper, bright and full of life.',
  },
  hearts: {
    preset: 'romantic',
    stickers: ['st-12', 'st-18', 'st-24', 'st-28'],
    secretNote: 'Four heart-framed photographs cheering for your happiness today.',
  },
  secret: {
    preset: 'celebration',
    stickers: ['st-09', 'st-11', 'st-29', 'st-30'],
    secretNote: 'The birthday secret: celebrating eighteen years of someone truly wonderful.',
  },
};

/**
 * "A Few Little Surprises" — Six distinct gift boxes with ribbon-untying reveal,
 * tailored photo bursts, framed portrait, flower gift, and replayable surprises.
 */
export function LittleGiftRoom({
  onGiftOpen,
  onDiscover,
  discoveredIds = [],
  reducedMotion = false,
  onInspectSticker,
}: LittleGiftRoomProps) {
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [activeGift, setActiveGift] = useState<GiftBoxItem | null>(null);
  const [replayNonce, setReplayNonce] = useState(0);
  const memoryPhoto = getPortraitById('photo-05');

  const allOpened = openedIds.length >= GIFT_ROOM_CONTENT.gifts.length;
  const secretFound = discoveredIds.includes('disc-gift');

  const handleOpen = (gift: GiftBoxItem, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onGiftOpen?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.35);
    setActiveGift(gift);
    setReplayNonce((n) => n + 1);
    setOpenedIds((prev) => (prev.includes(gift.id) ? prev : [...prev, gift.id]));
  };

  const activeMeta = activeGift ? GIFT_REVEAL_META[activeGift.kind] : null;

  return (
    <section
      id="little-gift-room"
      aria-label={GIFT_ROOM_CONTENT.heading}
      className="relative mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer
        section="gift-room"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />

      <div className="mb-8 text-center sm:mb-10">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          The Little Gift Room · {openedIds.length} / {GIFT_ROOM_CONTENT.gifts.length} Opened
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          {GIFT_ROOM_CONTENT.heading}
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
          {GIFT_ROOM_CONTENT.subtitle}
        </p>
        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            onDiscover?.('disc-gift', rect.left + rect.width * 0.5, rect.top);
          }}
          aria-label="Inspect hidden ribbon wish"
          className={`font-mono-tech mt-3 cursor-pointer rounded-full border px-3 py-1 text-[9px] uppercase tracking-[0.14em] transition-colors ${
            secretFound
              ? 'border-[var(--her-accent-rose)]/60 text-[var(--her-accent-blush)]'
              : 'border-[var(--her-border-muted)] text-[var(--her-ink-subtle)] hover:text-[var(--her-accent-champagne)]'
          }`}
        >
          {secretFound ? 'Ribbon Wish Found ♥' : '✿ Secret Ribbon Wish'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5">
        {GIFT_ROOM_CONTENT.gifts.map((gift) => {
          const isOpened = openedIds.includes(gift.id);
          const isSelected = activeGift?.id === gift.id;
          return (
            <button
              key={gift.id}
              type="button"
              onClick={(e) => handleOpen(gift, e)}
              aria-pressed={isOpened}
              className={`group flex min-h-[158px] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border p-5 text-center transition-all duration-300 hover:-translate-y-1 ${
                isSelected
                  ? 'border-[var(--her-accent-rose)] bg-[#301c26] shadow-[0_0_28px_rgba(232,140,165,0.22)]'
                  : isOpened
                    ? 'border-[var(--her-accent-champagne)]/60 bg-[#291a22]'
                    : 'border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/90'
              }`}
            >
              {/* Custom SVG wrapped gift box with animated lid lift when opened */}
              <svg
                width="64"
                height="60"
                viewBox="0 0 64 60"
                fill="none"
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:scale-105"
              >
                <rect x="10" y="24" width="44" height="30" rx="4" fill={gift.wrapColor} fillOpacity="0.92" />
                <g
                  style={{
                    transform: isOpened ? 'translateY(-4px) rotate(-3deg)' : 'translateY(0)',
                    transformOrigin: '32px 20px',
                    transition: 'transform 350ms ease',
                  }}
                >
                  <rect x="7" y="16" width="50" height="9" rx="3" fill={gift.wrapColor} />
                  <rect x="7" y="19" width="50" height="4" fill={gift.ribbonColor} />
                  <ellipse cx="26" cy="12" rx="6" ry="4" transform="rotate(-20 26 12)" stroke={gift.ribbonColor} strokeWidth="2.5" />
                  <ellipse cx="38" cy="12" rx="6" ry="4" transform="rotate(20 38 12)" stroke={gift.ribbonColor} strokeWidth="2.5" />
                </g>
                <rect x="28" y="24" width="8" height="30" fill={gift.ribbonColor} />
              </svg>

              <span className="font-editorial text-lg text-[var(--her-ink-ivory)]">
                {gift.title}
              </span>
              <span className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[var(--her-accent-champagne)]">
                {isOpened ? 'Opened ♥' : 'Tap to unwrap'}
              </span>
            </button>
          );
        })}
      </div>

      {activeGift && activeMeta && (
        <div
          role="region"
          aria-live="polite"
          aria-label={`Unwrapped ${activeGift.title}`}
          className="mt-6 rounded-2xl border border-[var(--her-accent-champagne)]/50 bg-[#271820] p-6 text-center shadow-xl"
        >
          <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
            {activeGift.title} · Unwrapped
          </p>

          {activeGift.kind === 'flower' && (
            <div className="my-3 flex justify-center">
              <FlowerArtwork kind="rose" color="#E88CA5" size={64} bloomed />
            </div>
          )}

          {activeGift.kind === 'memory' && (
            <div className="mx-auto my-4 max-w-sm overflow-hidden rounded-xl border border-[var(--her-accent-champagne)]/40">
              <img
                src={memoryPhoto.path}
                alt={`Gift memory: ${memoryPhoto.title}`}
                className="aspect-video w-full object-cover"
                style={{ filter: 'brightness(1.08) contrast(1.05) saturate(1.18)' }}
              />
            </div>
          )}

          <div className="mt-4">
            <PhotoBurstReveal
              active
              preset={activeMeta.preset}
              stickerIds={activeMeta.stickers}
              note={activeGift.message}
              subNote={activeMeta.secretNote}
              reducedMotion={reducedMotion}
              replayNonce={replayNonce}
              onInspectPhoto={onInspectSticker}
              onReplay={() => setReplayNonce((n) => n + 1)}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setReplayNonce((n) => n + 1)}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/50 px-4 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-accent-champagne)] hover:bg-[#e5c99b]/15"
            >
              Replay Gift
            </button>
            <button
              type="button"
              onClick={() => setActiveGift(null)}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-4 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
            >
              Close Gift
            </button>
          </div>
        </div>
      )}

      {allOpened && (
        <p className="font-editorial mx-auto mt-6 max-w-xl text-center text-xl italic text-[var(--her-accent-blush)]">
          {GIFT_ROOM_CONTENT.completionMessage}
        </p>
      )}
    </section>
  );
}
