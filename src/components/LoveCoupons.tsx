import { useState } from 'react';
import { LOVE_COUPONS_CONTENT } from '../config/loveExpansion';
import { getStickerCollectionByIds } from '../config/yaliniStickers';
import type { PortraitId } from '../types/experience';
import { YaliniStickerLayer } from './YaliniStickerLayer';

const COUPON_STICKER_MAP: Record<string, string> = {
  'coupon-01': 'st-13',
  'coupon-02': 'st-12',
  'coupon-03': 'st-15',
  'coupon-04': 'st-22',
  'coupon-05': 'st-20',
  'coupon-06': 'st-25',
  'coupon-07': 'st-16',
  'coupon-08': 'st-30',
};

export interface LoveCouponsProps {
  readonly onCollect?: (x: number, y: number) => void;
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

/**
 * "A Few Little Love Coupons" — Eight collectible tickets that unfold on tap/click
 * and reveal a miniature Yalini photo sticker when collected.
 */
export function LoveCoupons({
  onCollect,
  reducedMotion = false,
  onInspectSticker,
}: LoveCouponsProps) {
  const [unfoldedIds, setUnfoldedIds] = useState<string[]>([]);
  const [collectedIds, setCollectedIds] = useState<string[]>([]);

  const toggleUnfold = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onCollect?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.35);
    setUnfoldedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const toggleCollect = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setCollectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section
      id="love-coupons"
      aria-label={LOVE_COUPONS_CONTENT.heading}
      className="relative mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer
        section="coupons"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />
      <div className="mb-8 text-center sm:mb-10">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Collectible Tickets · {collectedIds.length} / {LOVE_COUPONS_CONTENT.coupons.length} Collected
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          {LOVE_COUPONS_CONTENT.heading}
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
          {LOVE_COUPONS_CONTENT.subtitle}
        </p>
        {(unfoldedIds.length > 0 || collectedIds.length > 0) && (
          <button
            type="button"
            onClick={() => {
              setUnfoldedIds([]);
              setCollectedIds([]);
            }}
            className="font-mono-tech mt-3 cursor-pointer rounded-full border border-[var(--her-border-muted)] px-4 py-1 text-[9px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
          >
            Reset Coupons
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LOVE_COUPONS_CONTENT.coupons.map((coupon) => {
          const isUnfolded = unfoldedIds.includes(coupon.id);
          const isCollected = collectedIds.includes(coupon.id);
          return (
            <div
              key={coupon.id}
              className="flex flex-col justify-between rounded-2xl border border-dashed p-5 transition-all duration-300"
              style={{
                borderColor: isCollected ? coupon.accent : 'rgba(229, 201, 155, 0.35)',
                backgroundColor: isUnfolded ? '#291a22' : '#1f131a',
              }}
            >
              <button
                type="button"
                onClick={(e) => toggleUnfold(coupon.id, e)}
                aria-expanded={isUnfolded}
                className="cursor-pointer text-left"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono-tech text-[9px] uppercase tracking-[0.16em]"
                    style={{ color: coupon.accent }}
                  >
                    {coupon.code}
                  </span>
                  <span aria-hidden="true" className="text-xs text-[var(--her-accent-rose)]">
                    ♥
                  </span>
                </div>

                <h3 className="font-editorial mt-2 text-xl text-[var(--her-ink-ivory)]">
                  {coupon.title}
                </h3>

                {isUnfolded ? (
                  <p className="font-editorial mt-2.5 text-base italic text-[var(--her-ink-secondary)]">
                    {coupon.message}
                  </p>
                ) : (
                  <p className="font-mono-tech mt-3 text-[9px] uppercase tracking-[0.14em] text-[var(--her-ink-subtle)]">
                    Tap to unfold ticket
                  </p>
                )}
              </button>

              {isUnfolded && (
                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={(e) => toggleCollect(coupon.id, e)}
                    aria-pressed={isCollected}
                    className={`font-mono-tech flex-1 cursor-pointer rounded-full border px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] transition-colors ${
                      isCollected
                        ? 'border-[var(--her-accent-rose)] bg-[#e88ca5]/25 text-[var(--her-ink-ivory)]'
                        : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]'
                    }`}
                  >
                    {isCollected ? 'Collected ♥' : 'Collect Coupon'}
                  </button>
                  {isCollected && (() => {
                    const stk = getStickerCollectionByIds([COUPON_STICKER_MAP[coupon.id] ?? 'st-13'])[0];
                    if (!stk) return null;
                    return (
                      <button
                        type="button"
                        onClick={() => onInspectSticker?.(stk.portraitId, stk.label)}
                        aria-label={`Inspect coupon photo: ${stk.label}`}
                        className="h-9 w-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-white/15 transition-transform hover:scale-110"
                      >
                        <img src={stk.assetPath} alt={stk.label} className="h-full w-full object-contain" />
                      </button>
                    );
                  })()}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

