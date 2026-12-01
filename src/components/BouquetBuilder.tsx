import { useMemo, useState } from 'react';
import {
  BOUQUET_ARRANGEMENTS,
  BOUQUET_CATEGORIES,
  BOUQUET_FLOWERS,
  BOUQUET_RIBBONS,
  BOUQUET_STUDIO_COPY,
  BOUQUET_WRAPPINGS,
  type ArrangementId,
  type BouquetCategory,
} from '../config/bouquetCatalog';
import { BOUQUET_FLOWER_NOTES } from '../config/universeConfig';
import { composeBouquetLayers, type BouquetSelection } from '../engine/bouquetComposer';
import { exportBouquetPng } from '../engine/bouquetExporter';
import type { PortraitId } from '../types/experience';
import { YaliniStickerLayer } from './YaliniStickerLayer';

export interface BouquetBuilderProps {
  readonly onFinish?: (x: number, y: number) => void;
  readonly reducedMotion?: boolean;
  readonly onInspectSticker?: (portraitId: PortraitId, caption: string) => void;
}

type StudioStep = 'flowers' | 'arrangement' | 'wrapping' | 'ribbon';

const DEFAULT_SELECTIONS: BouquetSelection[] = [
  { flowerId: 'red-rose', quantity: 2 },
  { flowerId: 'blush-rose', quantity: 2 },
  { flowerId: 'pink-peony', quantity: 1 },
  { flowerId: 'babys-breath', quantity: 1 },
  { flowerId: 'eucalyptus', quantity: 2 },
];

/**
 * Luxury Photorealistic Bouquet Studio: allows Yalini to customize flowers,
 * quantities, arrangement style, folded florist wrapping, and satin ribbon,
 * with live layered preview and high-res PNG export.
 */
export function BouquetBuilder({
  onFinish,
  reducedMotion = false,
  onInspectSticker,
}: BouquetBuilderProps) {
  const [step, setStep] = useState<StudioStep>('flowers');
  const [activeCategory, setActiveCategory] = useState<BouquetCategory>('roses');
  const [selections, setSelections] = useState<BouquetSelection[]>(DEFAULT_SELECTIONS);
  const [arrangement, setArrangement] = useState<ArrangementId>('classic-rounded');
  const [wrappingId, setWrappingId] = useState<string>(BOUQUET_WRAPPINGS[0].id);
  const [ribbonId, setRibbonId] = useState<string>(BOUQUET_RIBBONS[0].id);
  const [lastAddedFlowerId, setLastAddedFlowerId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [exporting, setExporting] = useState(false);

  const wrapping =
    BOUQUET_WRAPPINGS.find((w) => w.id === wrappingId) ?? BOUQUET_WRAPPINGS[0];
  const ribbon =
    BOUQUET_RIBBONS.find((r) => r.id === ribbonId) ?? BOUQUET_RIBBONS[0];

  const totalCount = useMemo(
    () => selections.reduce((sum, s) => sum + s.quantity, 0),
    [selections],
  );

  const layers = useMemo(
    () => composeBouquetLayers(selections, arrangement),
    [selections, arrangement],
  );

  const adjustFlower = (flowerId: string, delta: number) => {
    setFinished(false);
    if (delta > 0) setLastAddedFlowerId(flowerId);
    setSelections((prev) => {
      const existing = prev.find((s) => s.flowerId === flowerId);
      if (!existing) {
        if (delta <= 0 || totalCount >= 16) return prev;
        return [...prev, { flowerId, quantity: 1 }];
      }
      const nextQty = existing.quantity + delta;
      if (delta > 0 && totalCount >= 16) return prev;
      if (nextQty <= 0) return prev.filter((s) => s.flowerId !== flowerId);
      return prev.map((s) => (s.flowerId === flowerId ? { ...s, quantity: nextQty } : s));
    });
  };

  const getQty = (flowerId: string): number =>
    selections.find((s) => s.flowerId === flowerId)?.quantity ?? 0;

  const handleFinish = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (totalCount === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    onFinish?.(rect.left + rect.width * 0.5, rect.top);
    setFinished(true);
  };

  const handleExportPng = async () => {
    if (layers.length === 0 || exporting) return;
    setExporting(true);
    try {
      const blob = await exportBouquetPng(layers, wrapping, ribbon);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'yalini-18th-birthday-bouquet.png';
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    } catch {
      // Ignore export error in headless/mocked environments
    } finally {
      setExporting(false);
    }
  };

  const visibleFlowers = BOUQUET_FLOWERS.filter((f) => f.category === activeCategory);

  return (
    <section
      id="bouquet-builder"
      aria-label={BOUQUET_STUDIO_COPY.heading}
      className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-8 sm:py-20"
    >
      <YaliniStickerLayer
        section="bouquet"
        reducedMotion={reducedMotion}
        onInspectPhoto={onInspectSticker}
      />
      <div className="mb-8 text-center sm:mb-10">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[var(--her-accent-champagne)]">
          Photorealistic Floral Studio · {totalCount} / 16 Stems
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-normal text-[var(--her-ink-ivory)] sm:text-5xl">
          {BOUQUET_STUDIO_COPY.heading}
        </h2>
        <p className="font-editorial mt-2 text-base italic text-[var(--her-ink-secondary)] sm:text-lg">
          {BOUQUET_STUDIO_COPY.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[var(--her-border-muted)] bg-[var(--her-bg-surface)]/95 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-8 lg:grid-cols-[1.05fr_1fr]">
        {/* Large Central Live Preview */}
        <div
          className="relative flex min-h-[380px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-[var(--her-accent-champagne)]/30 p-5 sm:min-h-[470px]"
          style={{
            background: finished
              ? 'radial-gradient(circle at 50% 35%, rgba(232,140,165,0.28) 0%, rgba(41,23,34,0.98) 65%, #140c11 100%)'
              : 'radial-gradient(circle at 50% 38%, rgba(229,201,155,0.14) 0%, rgba(29,18,24,0.98) 68%, #140c11 100%)',
          }}
        >
          <div className="relative h-[310px] w-full max-w-[380px] sm:h-[360px]">
            {layers.length === 0 ? (
              <p className="font-editorial flex h-full items-center justify-center text-center text-lg italic text-[var(--her-ink-subtle)]">
                Select flowers from the studio to begin your bouquet…
              </p>
            ) : (
              <>
                {/* Back folded florist wrapping */}
                <svg
                  viewBox="0 0 320 340"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <polygon
                    points="68,145 160,82 252,145 190,305 130,305"
                    fill={wrapping.foldColor}
                  />
                </svg>

                {/* Layered photorealistic transparent PNG flower cutouts */}
                {layers.map((layer) => (
                  <img
                    key={layer.key}
                    src={layer.asset.imagePath}
                    alt={layer.asset.name}
                    loading="lazy"
                    style={{
                      left: `${layer.xNorm * 100}%`,
                      top: `${layer.yNorm * 100}%`,
                      zIndex: layer.zIndex,
                      transform: `translate(-50%, -50%) rotate(${layer.rotationDeg.toFixed(1)}deg) scale(${layer.scale.toFixed(2)})`,
                      filter: 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.34))',
                    }}
                    className="pointer-events-none absolute h-28 w-28 object-contain transition-all duration-300 sm:h-36 sm:w-36"
                  />
                ))}

                {/* Front folded wrapping + satin ribbon bow */}
                <svg
                  viewBox="0 0 320 340"
                  className="pointer-events-none absolute inset-0 z-30 h-full w-full"
                  aria-hidden="true"
                >
                  <polygon
                    points="74,174 164,218 190,308 130,308"
                    fill={wrapping.primaryColor}
                    fillOpacity="0.96"
                  />
                  <polygon
                    points="246,174 156,218 190,308 130,308"
                    fill={wrapping.foldColor}
                    fillOpacity="0.96"
                  />
                  {/* Ribbon collar & bow */}
                  <rect x="128" y="236" width="64" height="12" rx="5" fill={ribbon.color} />
                  <ellipse cx="144" cy="242" rx="16" ry="8" transform="rotate(-16 144 242)" fill={ribbon.color} />
                  <ellipse cx="176" cy="242" rx="16" ry="8" transform="rotate(16 176 242)" fill={ribbon.color} />
                  <circle cx="160" cy="242" r="5.5" fill={ribbon.highlight} />
                </svg>
              </>
            )}
          </div>

          {finished ? (
            <div className="relative z-40 mt-2 space-y-2 rounded-2xl border border-[var(--her-accent-rose)]/45 bg-black/45 p-4 text-center backdrop-blur-xs">
              <p className="font-editorial text-xl text-[var(--her-ink-ivory)]">
                {BOUQUET_STUDIO_COPY.finalTitle}
              </p>
              <p className="font-editorial text-sm italic text-[var(--her-ink-secondary)]">
                {BOUQUET_STUDIO_COPY.finalBody}
              </p>
              <p className="font-handwriting text-2xl text-[var(--her-accent-blush)]">
                {BOUQUET_STUDIO_COPY.finalClosing}
              </p>
              <p className="font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[var(--her-accent-champagne)]">
                {BOUQUET_STUDIO_COPY.exportDedication}
              </p>
            </div>
          ) : (
            <div className="space-y-1 text-center">
              {lastAddedFlowerId && BOUQUET_FLOWER_NOTES[lastAddedFlowerId] && (
                <p className="font-handwriting text-lg text-[var(--her-accent-blush)]">
                  “{BOUQUET_FLOWER_NOTES[lastAddedFlowerId]}”
                </p>
              )}
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--her-accent-champagne)]">
                {BOUQUET_ARRANGEMENTS.find((a) => a.id === arrangement)?.label} · {wrapping.label} · {ribbon.label}
              </p>
            </div>
          )}
        </div>

        {/* Step-by-step Studio Controls */}
        <div className="flex flex-col justify-between gap-5">
          <div>
            <div role="tablist" aria-label="Bouquet customisation steps" className="mb-4 flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'flowers', label: '1. Flowers' },
                  { id: 'arrangement', label: '2. Arrangement' },
                  { id: 'wrapping', label: '3. Wrapping' },
                  { id: 'ribbon', label: '4. Ribbon' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={step === tab.id}
                  onClick={() => setStep(tab.id)}
                  className={`font-mono-tech cursor-pointer rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] ${
                    step === tab.id
                      ? 'border-[var(--her-accent-champagne)] bg-[var(--her-accent-champagne)]/20 text-[var(--her-ink-ivory)]'
                      : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {step === 'flowers' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {BOUQUET_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      aria-pressed={activeCategory === cat.id}
                      className={`font-mono-tech cursor-pointer rounded-lg border px-2.5 py-1 text-[9px] uppercase tracking-[0.12em] ${
                        activeCategory === cat.id
                          ? 'border-[var(--her-accent-rose)] bg-[#e88ca5]/20 text-[var(--her-ink-ivory)]'
                          : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {visibleFlowers.map((flower) => {
                    const qty = getQty(flower.id);
                    return (
                      <div
                        key={flower.id}
                        className="flex flex-col items-center justify-between rounded-xl border border-[var(--her-border-muted)] bg-[var(--her-bg-void)]/65 p-2.5 text-center"
                      >
                        <img
                          src={flower.imagePath}
                          alt={flower.name}
                          loading="lazy"
                          className="h-14 w-14 object-contain"
                        />
                        <span className="font-editorial mt-1 text-sm text-[var(--her-ink-ivory)]">
                          {flower.name}
                        </span>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustFlower(flower.id, -1)}
                            disabled={qty === 0}
                            aria-label={`Remove ${flower.name}`}
                            className="font-mono-tech h-6 w-6 cursor-pointer rounded-full border border-[var(--her-border-muted)] text-xs text-[var(--her-ink-ivory)] disabled:opacity-30"
                          >
                            -
                          </button>
                          <span className="font-mono-tech min-w-4 text-[11px] text-[var(--her-accent-champagne)]">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustFlower(flower.id, 1)}
                            disabled={totalCount >= 16}
                            aria-label={`Add ${flower.name}`}
                            className="font-mono-tech h-6 w-6 cursor-pointer rounded-full border border-[var(--her-accent-rose)]/70 bg-[#e88ca5]/20 text-xs text-[var(--her-ink-ivory)] disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 'arrangement' && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {BOUQUET_ARRANGEMENTS.map((arr) => (
                  <button
                    key={arr.id}
                    type="button"
                    onClick={() => {
                      setFinished(false);
                      setArrangement(arr.id);
                    }}
                    aria-pressed={arrangement === arr.id}
                    className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                      arrangement === arr.id
                        ? 'border-[var(--her-accent-rose)] bg-[#e88ca5]/20'
                        : 'border-[var(--her-border-muted)] bg-[var(--her-bg-void)]/60'
                    }`}
                  >
                    <p className="font-editorial text-lg text-[var(--her-ink-ivory)]">{arr.label}</p>
                    <p className="font-editorial text-xs italic text-[var(--her-ink-secondary)]">
                      {arr.description}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {step === 'wrapping' && (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {BOUQUET_WRAPPINGS.map((wrap) => (
                  <button
                    key={wrap.id}
                    type="button"
                    onClick={() => {
                      setFinished(false);
                      setWrappingId(wrap.id);
                    }}
                    aria-pressed={wrappingId === wrap.id}
                    className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border p-3 text-center ${
                      wrappingId === wrap.id
                        ? 'border-[var(--her-accent-rose)] bg-[#e88ca5]/20'
                        : 'border-[var(--her-border-muted)] bg-[var(--her-bg-void)]/60'
                    }`}
                  >
                    <span
                      className="h-7 w-7 rounded-full border border-white/25"
                      style={{ backgroundColor: wrap.primaryColor }}
                    />
                    <span className="font-mono-tech text-[9px] uppercase tracking-[0.1em] text-[var(--her-ink-ivory)]">
                      {wrap.label}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {step === 'ribbon' && (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {BOUQUET_RIBBONS.map((rib) => (
                  <button
                    key={rib.id}
                    type="button"
                    onClick={() => {
                      setFinished(false);
                      setRibbonId(rib.id);
                    }}
                    aria-pressed={ribbonId === rib.id}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 ${
                      ribbonId === rib.id
                        ? 'border-[var(--her-accent-rose)] bg-[#e88ca5]/20'
                        : 'border-[var(--her-border-muted)] bg-[var(--her-bg-void)]/60'
                    }`}
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded-full border border-white/25"
                      style={{ backgroundColor: rib.color }}
                    />
                    <span className="font-mono-tech text-[9px] uppercase tracking-[0.1em] text-[var(--her-ink-ivory)]">
                      {rib.label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--her-border-muted)] pt-4">
            {finished && (
              <button
                type="button"
                onClick={() => setFinished(false)}
                className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-4 py-2 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-ivory)]"
              >
                Edit Bouquet
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setFinished(false);
                setSelections([]);
              }}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-border-muted)] px-4 py-2 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
            >
              Start Again
            </button>
            <button
              type="button"
              onClick={handleFinish}
              disabled={totalCount === 0}
              className="font-mono-tech cursor-pointer rounded-full bg-[var(--her-accent-champagne)] px-5 py-2 text-[10px] uppercase tracking-[0.16em] text-[#140c11] hover:opacity-90 disabled:opacity-40"
            >
              Finish Bouquet
            </button>
            <button
              type="button"
              onClick={handleExportPng}
              disabled={totalCount === 0 || exporting}
              className="font-mono-tech cursor-pointer rounded-full border border-[var(--her-accent-rose)]/75 bg-[#e88ca5]/20 px-4 py-2 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-ivory)] hover:bg-[#e88ca5]/35 disabled:opacity-40"
            >
              {exporting ? 'Saving…' : 'Save Bouquet Image'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
