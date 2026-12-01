import { useEffect, useRef } from 'react';
import { useMemoryNavigation } from '../hooks/useMemoryNavigation';
import { useExperience } from '../state/experienceStore';
import { MemoryPresentation } from './MemoryPresentation';
import { MemoryTimeline } from './MemoryTimeline';

export interface MemoryGardenProps {
  readonly onMemoryTransition?: () => void;
  readonly onDiscover?: (id: string, x: number, y: number) => void;
}

/**
 * The Memory Garden: a warm photo-journal presentation of the nine original
 * photographs (01 -> 09) with swipe support, keyboard navigation, and floral bursts.
 */
export function MemoryGarden({ onMemoryTransition, onDiscover }: MemoryGardenProps) {
  const { activePortrait } = useExperience();
  const { activeMemory, nextMemory, prevMemory } = useMemoryNavigation();
  const touchStartXRef = useRef<number | null>(null);
  const prevMemoryIdRef = useRef(activeMemory.id);

  useEffect(() => {
    if (prevMemoryIdRef.current !== activeMemory.id) {
      prevMemoryIdRef.current = activeMemory.id;
      onMemoryTransition?.();
    }
  }, [activeMemory.id, onMemoryTransition]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 42) return;
    if (dx < 0) nextMemory();
    else prevMemory();
  };

  return (
    <section
      id="memory-garden"
      aria-label="The Memory Garden"
      className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <div className="mb-8 text-center sm:mb-10">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Nine Memories · 01 → 09
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          The Memory Garden
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
          Every frame held in order, just as it belongs.
        </p>
        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            onDiscover?.('disc-memory', rect.left + rect.width * 0.5, rect.top);
          }}
          aria-label="Inspect hidden memory note"
          className="font-mono-tech mt-2 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--her-border-muted)] px-3 py-1 text-[9px] uppercase tracking-[0.14em] text-[var(--her-accent-champagne)] hover:border-[var(--her-accent-rose)]"
        >
          ♥ Hidden Note
        </button>
      </div>

      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative overflow-hidden rounded-2xl border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/95 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:p-7"
      >
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--her-accent-champagne)]/30 bg-[#181016]">
          <img
            src={activePortrait.path}
            alt={`Memory ${activePortrait.code}: ${activeMemory.title}`}
            className="h-full w-full object-contain transition-opacity duration-500"
            style={{
              filter: 'brightness(1.08) contrast(1.05) saturate(1.18)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-3 rounded-full bg-[var(--her-bg-void)]/75 px-3 py-1 text-[10px] font-mono-tech uppercase tracking-[0.18em] text-[var(--her-accent-champagne)]"
          >
            {activePortrait.code} / 09
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <MemoryPresentation />
          <MemoryTimeline />
        </div>
      </div>
    </section>
  );
}

