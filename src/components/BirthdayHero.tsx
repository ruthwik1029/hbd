import { BIRTHDAY_HERO } from '../config/birthday';
import { useExperience } from '../state/experienceStore';
import type { PortraitId } from '../types/experience';
import { PortraitStage } from './PortraitStage';
import { YaliniStickerLayer } from './YaliniStickerLayer';

export interface BirthdayHeroProps {
  readonly onFlowerTap?: (x: number, y: number) => void;
  readonly onDiscover?: (id: string, x: number, y: number) => void;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

/**
 * Main Birthday Hero showcasing the interactive portrait canvas framed with
 * warm floral accents, direct Photo-mode access, and a smooth entry to memories.
 */
export function BirthdayHero({ onFlowerTap, onDiscover, onInspectSticker }: BirthdayHeroProps) {
  const {
    reducedMotion,
    state: { renderMode },
    setRenderMode,
  } = useExperience();

  const scrollToMemories = () => {
    const target = document.getElementById('memory-garden');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="portrait-stage"
      aria-label="Birthday portrait hero for Yalini"
      className="relative flex flex-col"
    >
      <div className="relative h-[64dvh] min-h-[380px] w-full overflow-hidden border-b border-[var(--her-border-muted)] sm:h-[76dvh] sm:min-h-[520px]">
        <PortraitStage />

        {/* Subtle botanical corner accents that frame the stage without covering the portrait */}
        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const cx = rect.left + rect.width * 0.5;
            const cy = rect.top + rect.height * 0.5;
            onFlowerTap?.(cx, cy);
            onDiscover?.('disc-hero', cx, cy);
          }}
          aria-label="Tap floral accent to bloom"
          className="animate-gentle-sway absolute bottom-4 left-4 z-20 cursor-pointer rounded-full border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/65 p-2 text-[var(--her-accent-blush)] backdrop-blur-xs transition-transform hover:scale-110 sm:bottom-6 sm:left-6"
          title="Tap to bloom"
        >
          <span aria-hidden="true" className="text-base leading-none">
            ✿
          </span>
        </button>
      </div>

      <div
        className="relative z-20 mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-4 px-5 py-6 text-center sm:flex-row sm:px-8 sm:py-7 sm:text-left"
        style={{
          background:
            'linear-gradient(180deg, rgba(29, 18, 24, 0.96) 0%, rgba(20, 12, 17, 1) 100%)',
        }}
      >
        <YaliniStickerLayer
          section="hero"
          reducedMotion={reducedMotion}
          onInspectPhoto={onInspectSticker}
        />
        <div className="space-y-1.5">
          <p className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[var(--her-accent-champagne)]">
            {BIRTHDAY_HERO.badge}
          </p>
          <h2 className="font-editorial text-3xl font-normal tracking-[0.03em] text-[var(--her-ink-ivory)] sm:text-4xl">
            {BIRTHDAY_HERO.title}
          </h2>
          <p className="font-editorial max-w-xl text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
            {BIRTHDAY_HERO.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-end">
          {renderMode !== 'photo' && (
            <button
              type="button"
              onClick={() => setRenderMode('photo')}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-champagne)]/60 bg-[var(--her-bg-garden)] px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-[var(--her-accent-champagne)] transition-colors hover:border-[var(--her-accent-rose)] hover:text-[var(--her-ink-ivory)]"
            >
              {BIRTHDAY_HERO.viewPhotoCta}
            </button>
          )}
          <button
            type="button"
            onClick={scrollToMemories}
            className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-rose)]/70 bg-[#e88ca5]/20 px-5 py-2 text-[10px] uppercase tracking-[0.18em] text-[var(--her-ink-ivory)] transition-all hover:bg-[#e88ca5]/35"
          >
            {BIRTHDAY_HERO.exploreCta}
          </button>
        </div>
      </div>
    </section>
  );
}

