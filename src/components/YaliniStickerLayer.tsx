import { getPortraitById } from '../config/portraits';
import {
  getStickersForSection,
  type StickerSectionId,
  type YaliniStickerConfig,
} from '../config/yaliniStickers';
import type { PortraitId } from '../types/experience';

export interface YaliniStickerLayerProps {
  readonly section: StickerSectionId;
  readonly reducedMotion: boolean;
  readonly onInspectPhoto?: (portraitId: PortraitId, caption: string) => void;
}

const POSITION_CLASSES: Record<YaliniStickerConfig['position'], string> = {
  'top-left': 'top-3 left-3 sm:top-4 sm:left-4',
  'top-right': 'top-3 right-3 sm:top-4 sm:right-4',
  'bottom-left': 'bottom-3 left-3 sm:bottom-4 sm:left-4',
  'bottom-right': 'bottom-3 right-3 sm:bottom-4 sm:right-4',
};

/**
 * Renders section-scoped, deterministically placed photographic stickers of Yalini
 * with optional lightbox inspection and reduced-motion safety.
 */
export function YaliniStickerLayer({
  section,
  reducedMotion,
  onInspectPhoto,
}: YaliniStickerLayerProps) {
  const stickers = getStickersForSection(section);
  if (stickers.length === 0) return null;

  return (
    <>
      {stickers.map((stk) => {
        const animClass =
          !reducedMotion && (stk.animation === 'sway' || stk.animation === 'float')
            ? 'animate-gentle-sway'
            : '';
        const responsiveVisibility = stk.hideOnMobile ? 'hidden md:block' : 'block';
        const portrait = getPortraitById(stk.portraitId);

        const imgNode = (
          <img
            src={stk.assetPath}
            alt={stk.interactive ? `View photo sticker: ${stk.caption}` : ''}
            loading="lazy"
            className="h-auto w-full select-none object-contain drop-shadow-md"
          />
        );

        const sharedStyle = {
          width: `clamp(${stk.mobileSizePx}px, 8vw, ${stk.desktopSizePx}px)`,
          transform: `rotate(${stk.rotationDeg}deg)`,
        };

        if (stk.interactive && onInspectPhoto) {
          return (
            <button
              key={stk.id}
              type="button"
              onClick={() => onInspectPhoto(stk.portraitId, `${portrait.title} — ${stk.caption}`)}
              aria-label={`Inspect photo sticker: ${stk.caption}`}
              style={sharedStyle}
              className={`${responsiveVisibility} ${POSITION_CLASSES[stk.position]} ${animClass} pointer-events-auto absolute z-20 cursor-pointer rounded-xl transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-[var(--her-accent-champagne)]`}
            >
              {imgNode}
            </button>
          );
        }

        return (
          <div
            key={stk.id}
            aria-hidden="true"
            style={sharedStyle}
            className={`${responsiveVisibility} ${POSITION_CLASSES[stk.position]} ${animClass} pointer-events-none absolute z-10`}
          >
            {imgNode}
          </div>
        );
      })}
    </>
  );
}

export interface StickerLightboxProps {
  readonly portraitId: PortraitId | null;
  readonly caption: string;
  readonly onClose: () => void;
}

/**
 * Dismissible Lightbox displaying the original full photograph when a photo sticker is tapped.
 */
export function StickerLightbox({ portraitId, caption, onClose }: StickerLightboxProps) {
  if (!portraitId) return null;
  const portrait = getPortraitById(portraitId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Original photograph: ${portrait.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl border border-[var(--her-accent-champagne)]/45 bg-[var(--her-bg-surface)] p-4 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
              Memory {portrait.code} · Original Photograph
            </span>
            <h3 className="font-editorial text-2xl text-[var(--her-ink-ivory)]">
              {portrait.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo lightbox"
            className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-ivory)] hover:border-[var(--her-accent-rose)]"
          >
            Close
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--her-border-muted)] bg-[#140c11]">
          <img
            src={portrait.path}
            alt={portrait.title}
            className="aspect-video w-full object-contain"
          />
        </div>

        <p className="font-editorial mt-3 text-center text-base italic text-[var(--her-ink-secondary)]">
          {caption}
        </p>
      </div>
    </div>
  );
}

