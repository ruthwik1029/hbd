import { useState } from 'react';
import { CONSTELLATION_CONTENT } from '../config/loveExpansion';
import { MEMORY_SEQUENCE } from '../config/memories';
import { getPortraitById } from '../config/portraits';
import type { PortraitId } from '../types/experience';
import { PhotoBurstReveal } from './PhotoBurstReveal';
import { YaliniStickerLayer } from './YaliniStickerLayer';

// Nine star coordinates arranged in a gentle heart-shaped constellation [0..100]
const HEART_STAR_COORDS: readonly { readonly x: number; readonly y: number }[] = [
  { x: 50, y: 34 }, // 01 center dip
  { x: 34, y: 20 }, // 02 left upper lobe
  { x: 18, y: 34 }, // 03 left outer
  { x: 26, y: 56 }, // 04 left lower
  { x: 50, y: 80 }, // 05 bottom tip
  { x: 74, y: 56 }, // 06 right lower
  { x: 82, y: 34 }, // 07 right outer
  { x: 66, y: 20 }, // 08 right upper lobe
  { x: 50, y: 52 }, // 09 inner heart star
];

export interface MemoryConstellationProps {
  readonly onDiscover?: (id: string, x: number, y: number) => void;
  readonly discoveredIds?: readonly string[];
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

/**
 * "Our Little Universe" — Interactive nine-star heart constellation mapped 1:1
 * to the original nine photographs and memory captions.
 */
export function MemoryConstellation({
  onDiscover,
  discoveredIds = [],
  reducedMotion = false,
  onInspectSticker,
}: MemoryConstellationProps) {
  const [discoveredStars, setDiscoveredStars] = useState<string[]>([MEMORY_SEQUENCE[0].id]);
  const [selectedId, setSelectedId] = useState<string>(MEMORY_SEQUENCE[0].id);

  const selectedMemory =
    MEMORY_SEQUENCE.find((m) => m.id === selectedId) ?? MEMORY_SEQUENCE[0];
  const selectedPortrait = getPortraitById(selectedMemory.portraitId);
  const allFound = discoveredStars.length >= MEMORY_SEQUENCE.length;
  const secretFound = discoveredIds.includes('disc-constellation');

  const handleSelectStar = (memoryId: string) => {
    setSelectedId(memoryId);
    setDiscoveredStars((prev) => (prev.includes(memoryId) ? prev : [...prev, memoryId]));
  };

  return (
    <section
      id="our-little-universe"
      aria-label={CONSTELLATION_CONTENT.heading}
      className="relative mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer
        section="universe"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />
      <div className="mb-8 text-center sm:mb-10">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Constellation · {discoveredStars.length} / {MEMORY_SEQUENCE.length} Stars Lit
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          {CONSTELLATION_CONTENT.heading}
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
          {CONSTELLATION_CONTENT.subtitle}
        </p>
        <div className="mt-3 flex items-center justify-center gap-2" aria-label="Yalini constellation letters">
          {['Y', 'A', 'L', 'I', 'N', 'I'].map((letter, idx) => {
            const lit = discoveredStars.length >= idx + 2;
            return (
              <span
                key={idx}
                className={`font-editorial text-lg tracking-[0.18em] transition-all ${
                  lit ? 'text-[var(--her-accent-rose)] drop-shadow-[0_0_8px_rgba(232,140,165,0.8)]' : 'text-white/20'
                }`}
              >
                {letter}
              </span>
            );
          })}
          <span className="font-handwriting ml-2 text-lg text-[var(--her-accent-champagne)]">
            ✦ Kutti
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_1fr]">
        {/* Interactive star sky */}
        <div
          className="relative min-h-[320px] overflow-hidden rounded-2xl border border-[var(--her-border-muted)] p-4 sm:min-h-[370px]"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(232, 140, 165, 0.14) 0%, rgba(30, 18, 34, 0.96) 65%, #120b15 100%)',
          }}
        >
          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {MEMORY_SEQUENCE.slice(0, 8).map((mem, idx) => {
              const nextMem = MEMORY_SEQUENCE[(idx + 1) % 8];
              const bothLit =
                discoveredStars.includes(mem.id) && discoveredStars.includes(nextMem.id);
              if (!bothLit && !allFound) return null;
              const p1 = HEART_STAR_COORDS[idx];
              const p2 = HEART_STAR_COORDS[(idx + 1) % 8];
              return (
                <line
                  key={`${mem.id}-${nextMem.id}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={allFound ? '#E88CA5' : '#E5C99B'}
                  strokeOpacity={allFound ? 0.78 : 0.45}
                  strokeWidth="0.6"
                />
              );
            })}
          </svg>

          {MEMORY_SEQUENCE.map((memory, idx) => {
            const coord = HEART_STAR_COORDS[idx];
            const isLit = discoveredStars.includes(memory.id);
            const isSelected = selectedId === memory.id;
            return (
              <button
                key={memory.id}
                type="button"
                onClick={() => handleSelectStar(memory.id)}
                aria-label={`Memory star ${String(memory.order).padStart(2, '0')}: ${memory.title}`}
                aria-pressed={isSelected}
                style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full p-2.5 transition-transform duration-300 ${
                  isSelected ? 'scale-125' : 'hover:scale-110'
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-mono-tech transition-all ${
                    isSelected
                      ? 'border-[#fcf7f2] bg-[#e88ca5] text-[#140c11] shadow-[0_0_20px_rgba(232,140,165,0.9)]'
                      : isLit
                        ? 'border-[#e5c99b] bg-[#e5c99b]/30 text-[#fcf7f2] shadow-[0_0_12px_rgba(229,201,155,0.6)]'
                        : 'border-white/30 bg-white/10 text-white/75'
                  }`}
                >
                  ✦
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onDiscover?.('disc-constellation', rect.left + rect.width * 0.5, rect.top);
            }}
            aria-label="Inspect secret wishing star"
            className="font-mono-tech absolute right-3 bottom-3 cursor-pointer rounded-full border border-[var(--her-border-muted)] bg-black/30 px-3 py-1 text-[9px] uppercase tracking-[0.14em] text-[var(--her-accent-champagne)] hover:border-[var(--her-accent-rose)]"
          >
            {secretFound ? 'Secret Star Lit ♥' : '✧ Tiny Star'}
          </button>
        </div>

        {/* Selected memory preview */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/95 p-5">
          <div>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--her-accent-champagne)]/30 bg-[#181016]">
              <img
                src={selectedPortrait.path}
                alt={`Star ${selectedPortrait.code}: ${selectedMemory.title}`}
                className="h-full w-full object-contain"
                style={{ filter: 'brightness(1.08) contrast(1.05) saturate(1.18)' }}
              />
            </div>

            <div className="mt-4">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
                Star {String(selectedMemory.order).padStart(2, '0')} of 09
              </span>
              <p className="font-editorial mt-1 text-2xl text-[var(--her-ink-ivory)]">
                {selectedMemory.title}
              </p>
              <p className="font-editorial mt-1 text-base italic text-[var(--her-ink-secondary)]">
                {selectedMemory.caption}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--her-border-muted)] pt-3">
            {allFound ? (
              <p className="font-editorial text-base italic text-[var(--her-accent-blush)]">
                {CONSTELLATION_CONTENT.completionMessage}
              </p>
            ) : (
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-subtle)]">
                Discover all 9 stars to complete the heart
              </span>
            )}
            <button
              type="button"
              onClick={() =>
                document.getElementById('memory-garden')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-3.5 py-1.5 text-[9px] uppercase tracking-[0.14em] text-[var(--her-ink-ivory)] hover:border-[var(--her-accent-rose)]"
            >
              {CONSTELLATION_CONTENT.returnLabel}
            </button>
          </div>
        </div>
      </div>

      {(allFound || secretFound) && (
        <div className="mt-6">
          <PhotoBurstReveal
            active
            preset="memory"
            stickerIds={['st-11', 'st-23', 'st-24', 'st-29']}
            title="A Starlight Collage of You"
            note="Every star in this heart constellation glows with a memory of you, Kutti."
            subNote="Tap any photograph to view it full-size."
            reducedMotion={reducedMotion}
            onInspectPhoto={onInspectSticker}
          />
        </div>
      )}
    </section>
  );
}

