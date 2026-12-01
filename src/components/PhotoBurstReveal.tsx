import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getStickerCollectionByIds,
  preloadStickerAssets,
  type StickerCollectionEntry,
} from '../config/yaliniStickers';
import type { PortraitId } from '../types/experience';

export type PhotoBurstPreset =
  | 'gentle'
  | 'romantic'
  | 'celebration'
  | 'memory'
  | 'surprise';

export interface PhotoBurstRevealProps {
  readonly active: boolean;
  readonly preset?: PhotoBurstPreset;
  readonly stickerIds: readonly string[];
  readonly title?: string;
  readonly note: string;
  readonly subNote?: string;
  readonly reducedMotion?: boolean;
  readonly replayNonce?: number;
  readonly onInspectPhoto?: (portraitId: PortraitId, caption: string) => void;
  readonly onReplay?: () => void;
  readonly onClose?: () => void;
}

const PRESET_STYLE: Record<
  PhotoBurstPreset,
  { glow: string; badge: string; accent: string; symbols: readonly string[] }
> = {
  gentle: {
    glow: 'radial-gradient(circle, rgba(247,197,210,0.28) 0%, rgba(232,140,165,0.08) 55%, transparent 75%)',
    badge: 'Gentle Burst',
    accent: '#F7C5D2',
    symbols: ['✿', '✦', '♡'],
  },
  romantic: {
    glow: 'radial-gradient(circle, rgba(232,140,165,0.34) 0%, rgba(141,47,82,0.14) 55%, transparent 75%)',
    badge: 'Romantic Burst',
    accent: '#E88CA5',
    symbols: ['♥', '✿', '♥'],
  },
  celebration: {
    glow: 'radial-gradient(circle, rgba(229,201,155,0.34) 0%, rgba(232,140,165,0.12) 55%, transparent 75%)',
    badge: 'Celebration Burst',
    accent: '#E5C99B',
    symbols: ['✦', '♥', '❀'],
  },
  memory: {
    glow: 'radial-gradient(circle, rgba(203,183,232,0.3) 0%, rgba(229,201,155,0.1) 55%, transparent 75%)',
    badge: 'Memory Burst',
    accent: '#CBB7E8',
    symbols: ['✦', '♡', '✿'],
  },
  surprise: {
    glow: 'radial-gradient(circle, rgba(246,184,158,0.32) 0%, rgba(232,140,165,0.12) 55%, transparent 75%)',
    badge: 'Surprise Burst',
    accent: '#F6B89E',
    symbols: ['❀', '✦', '♥'],
  },
};

function computeSpreadTransform(
  idx: number,
  total: number,
  settled: boolean,
  reducedMotion: boolean,
): { rotate: number; translateY: number; scale: number } {
  const mid = (total - 1) / 2;
  const offset = idx - mid;
  const rotate = offset * 6.5;
  const translateY = Math.abs(offset) * 5;
  if (reducedMotion || settled) {
    return { rotate, translateY, scale: 1 };
  }
  return { rotate: rotate * 0.3, translateY: 16, scale: 0.72 };
}

/**
 * Reusable controlled photo-sticker burst composition triggered by flowers,
 * stars, letters, gifts, cake wishes, and hidden discoveries.
 */
export function PhotoBurstReveal({
  active,
  preset = 'romantic',
  stickerIds,
  title,
  note,
  subNote,
  reducedMotion = false,
  replayNonce = 0,
  onInspectPhoto,
  onReplay,
  onClose,
}: PhotoBurstRevealProps) {
  const [settled, setSettled] = useState(reducedMotion);
  const lastTriggerRef = useRef(0);

  const stickers: readonly StickerCollectionEntry[] = useMemo(
    () => getStickerCollectionByIds(stickerIds).slice(0, 7),
    [stickerIds],
  );

  useEffect(() => {
    if (!active) return;
    preloadStickerAssets(stickers.map((s) => s.assetPath));
  }, [active, stickers]);

  useEffect(() => {
    if (!active) {
      setSettled(false);
      return;
    }
    if (reducedMotion) {
      setSettled(true);
      return;
    }
    setSettled(false);
    const timer = window.setTimeout(() => setSettled(true), 50);
    return () => window.clearTimeout(timer);
  }, [active, replayNonce, reducedMotion, stickerIds]);

  if (!active || stickers.length === 0) return null;

  const styleMeta = PRESET_STYLE[preset];

  const handleSafeReplay = () => {
    const now = Date.now();
    if (now - lastTriggerRef.current < 350) return;
    lastTriggerRef.current = now;
    onReplay?.();
  };

  return (
    <div
      role="region"
      aria-label={title ?? styleMeta.badge}
      className="relative overflow-hidden rounded-2xl border border-[var(--her-accent-rose)]/40 bg-[#25151d]/95 px-4 py-6 text-center shadow-[0_16px_48px_rgba(0,0,0,0.45)] sm:px-6"
    >
      {/* Expanding soft glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background: styleMeta.glow,
          opacity: settled ? 1 : 0.35,
        }}
      />

      <div className="relative z-10">
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
          <span
            className="font-mono-tech rounded-full border px-2.5 py-0.5 text-[9px] uppercase tracking-[0.2em]"
            style={{
              borderColor: `${styleMeta.accent}66`,
              color: styleMeta.accent,
            }}
          >
            {styleMeta.symbols.join(' ')} · {styleMeta.badge}
          </span>
        </div>

        {title && (
          <h4 className="font-editorial text-xl text-[var(--her-ink-ivory)] sm:text-2xl">
            {title}
          </h4>
        )}

        {/* Controlled sticker spread composition */}
        <div className="my-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
          {stickers.map((stk, idx) => {
            const tx = computeSpreadTransform(idx, stickers.length, settled, reducedMotion);
            const delayMs = reducedMotion ? 0 : idx * 65;
            const transformStyle = `translateY(${tx.translateY}px) rotate(${tx.rotate}deg) scale(${tx.scale})`;

            return (
              <button
                key={`${stk.id}-${replayNonce}`}
                type="button"
                onClick={() => onInspectPhoto?.(stk.portraitId, stk.label)}
                aria-label={`Inspect ${stk.label}`}
                style={{
                  transform: transformStyle,
                  opacity: settled ? 1 : 0.15,
                  transition: reducedMotion
                    ? 'none'
                    : `transform 520ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, opacity 420ms ease ${delayMs}ms`,
                }}
                className="group relative w-20 cursor-pointer rounded-xl p-1 focus-visible:outline-2 focus-visible:outline-[var(--her-accent-champagne)] sm:w-24"
              >
                <img
                  src={stk.assetPath}
                  alt={stk.label}
                  className="h-auto w-full select-none object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            );
          })}
        </div>

        <p className="font-editorial mx-auto max-w-xl text-lg text-[var(--her-ink-ivory)] sm:text-xl">
          “{note}”
        </p>
        {subNote && (
          <p className="font-handwriting mt-1.5 text-xl text-[var(--her-accent-blush)]">
            {subNote}
          </p>
        )}

        {(onReplay || onClose) && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {onReplay && (
              <button
                type="button"
                onClick={handleSafeReplay}
                className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/50 px-3.5 py-1 text-[9px] uppercase tracking-[0.16em] text-[var(--her-accent-champagne)] transition-colors hover:bg-[#e5c99b]/15"
              >
                Replay Burst
              </button>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-3.5 py-1 text-[9px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)] transition-colors hover:text-[var(--her-ink-ivory)]"
              >
                Close Reveal
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

