import { useState } from 'react';
import { BLOOMING_GARDEN } from '../config/loveExpansion';
import type { PortraitId } from '../types/experience';
import { FlowerArtwork } from './FlowerArtwork';
import { FlowerReveal } from './FlowerReveal';
import { PhotoBurstReveal } from './PhotoBurstReveal';
import { YaliniStickerLayer } from './YaliniStickerLayer';

export interface BloomingGardenProps {
  readonly onBloom?: (x: number, y: number) => void;
  readonly onDiscover?: (id: string, x: number, y: number) => void;
  readonly discoveredIds?: readonly string[];
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

/**
 * "Little Flowers, Little Feelings" — Interactive botanical garden where tapping
 * any flower triggers a flower-specific bloom choreography, a Yalini photo burst,
 * and adds the bloom to Kutti's bouquet.
 */
export function BloomingGarden({
  onBloom,
  onDiscover,
  discoveredIds = [],
  reducedMotion = false,
  onInspectSticker,
}: BloomingGardenProps) {
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const [activeFlowerId, setActiveFlowerId] = useState<string | null>(null);
  const [gardenReplayNonce, setGardenReplayNonce] = useState(0);

  const totalFlowers = BLOOMING_GARDEN.flowers.length;
  const allCollected = collectedIds.length >= totalFlowers;
  const activeFlower = BLOOMING_GARDEN.flowers.find((f) => f.id === activeFlowerId) ?? null;
  const secretFound = discoveredIds.includes('disc-garden');

  const handleSelect = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onBloom?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.35);
    setActiveFlowerId(id);
    setCollectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleReset = () => {
    setCollectedIds([]);
    setActiveFlowerId(null);
  };

  return (
    <section
      id="blooming-garden"
      aria-label={BLOOMING_GARDEN.heading}
      className="relative mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer
        section="blooming-garden"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />
      <div className="mb-8 text-center sm:mb-10">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Interactive Garden · {collectedIds.length} / {totalFlowers} Bloomed
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          {BLOOMING_GARDEN.heading}
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
          {BLOOMING_GARDEN.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-5">
        {BLOOMING_GARDEN.flowers.map((flower) => {
          const isCollected = collectedIds.includes(flower.id);
          const isSelected = activeFlowerId === flower.id;
          return (
            <button
              key={flower.id}
              type="button"
              onClick={(e) => handleSelect(flower.id, e)}
              aria-pressed={isCollected}
              className={`group flex min-h-[146px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[var(--her-accent-champagne)] ${
                isSelected
                  ? 'border-[var(--her-accent-rose)] bg-[#2f1a24] shadow-[0_0_28px_rgba(232,140,165,0.28)]'
                  : isCollected
                    ? 'border-[var(--her-accent-champagne)]/45 bg-[#25161e]'
                    : 'border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/85 hover:border-[var(--her-accent-rose)]/60'
              }`}
            >
              <div
                className={`transition-transform duration-500 ${
                  isCollected ? 'scale-110' : 'group-hover:scale-105'
                }`}
              >
                <FlowerArtwork kind={flower.kind} color={flower.color} size={58} bloomed={isCollected} />
              </div>
              <span className="font-editorial text-base text-[var(--her-ink-ivory)]">
                {flower.name}
              </span>
              <span className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[var(--her-accent-champagne)]">
                {isCollected ? 'Bloomed ♥' : 'Tap to bloom'}
              </span>
            </button>
          );
        })}
      </div>

      <FlowerReveal
        flower={activeFlower}
        reducedMotion={reducedMotion}
        onClose={() => setActiveFlowerId(null)}
        onInspectPhoto={onInspectSticker}
      />

      {/* Bouquet collection area */}
      <div className="mt-8 rounded-2xl border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/90 px-5 py-6 text-center sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
            Your Collected Bouquet ({collectedIds.length}/{totalFlowers})
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                onDiscover?.('disc-garden', rect.left + rect.width * 0.5, rect.top);
              }}
              aria-label="Inspect hidden garden bud"
              className={`font-mono-tech cursor-pointer rounded-full border px-3 py-1 text-[9px] uppercase tracking-[0.14em] transition-colors ${
                secretFound
                  ? 'border-[var(--her-accent-rose)]/60 text-[var(--her-accent-blush)]'
                  : 'border-[var(--her-border-muted)] text-[var(--her-ink-subtle)] hover:text-[var(--her-accent-champagne)]'
              }`}
            >
              {secretFound ? 'Secret Bud Found ♥' : '✿ Secret Bud'}
            </button>
            {collectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-3 py-1 text-[9px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
              >
                Reset Garden
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 flex min-h-[76px] flex-wrap items-center justify-center gap-1.5">
          {collectedIds.length === 0 ? (
            <p className="font-editorial text-base italic text-[var(--her-ink-subtle)]">
              Tap the flowers above to gather your birthday bouquet…
            </p>
          ) : (
            collectedIds.map((id) => {
              const f = BLOOMING_GARDEN.flowers.find((item) => item.id === id);
              if (!f) return null;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFlowerId(f.id)}
                  aria-label={`Revisit ${f.name}`}
                  className="cursor-pointer transition-transform duration-300 hover:scale-110"
                >
                  <FlowerArtwork kind={f.kind} color={f.color} size={46} bloomed />
                </button>
              );
            })
          )}
        </div>

        {allCollected && (
          <div className="mt-6">
            <PhotoBurstReveal
              active
              preset="celebration"
              stickerIds={['st-10', 'st-13', 'st-20', 'st-25', 'st-30']}
              title="Your Garden Bloomed Together"
              note={BLOOMING_GARDEN.completionMessage}
              subNote="Every flower in this garden carries a piece of your smile."
              reducedMotion={reducedMotion}
              replayNonce={gardenReplayNonce}
              onInspectPhoto={onInspectSticker}
              onReplay={() => setGardenReplayNonce((n) => n + 1)}
            />
          </div>
        )}
      </div>
    </section>
  );
}
