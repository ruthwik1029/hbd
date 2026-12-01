import {
  BOUQUET_FLOWERS,
  type ArrangementId,
  type BouquetFlowerAsset,
} from '../config/bouquetCatalog';

export interface BouquetSelection {
  readonly flowerId: string;
  readonly quantity: number;
}

export interface ComposedFlowerLayer {
  readonly key: string;
  readonly asset: BouquetFlowerAsset;
  readonly xNorm: number; // [0..1] horizontal center in preview
  readonly yNorm: number; // [0..1] vertical center in preview
  readonly rotationDeg: number;
  readonly scale: number;
  readonly zIndex: number;
}

function getArrangementSpread(arrangement: ArrangementId): {
  readonly radiusX: number;
  readonly radiusY: number;
  readonly centerY: number;
  readonly tiltSpread: number;
} {
  switch (arrangement) {
    case 'romantic-rose':
      return { radiusX: 0.16, radiusY: 0.12, centerY: 0.42, tiltSpread: 18 };
    case 'loose-garden':
      return { radiusX: 0.25, radiusY: 0.17, centerY: 0.39, tiltSpread: 28 };
    case 'premium-luxury':
      return { radiusX: 0.21, radiusY: 0.18, centerY: 0.37, tiltSpread: 22 };
    case 'minimal-elegant':
      return { radiusX: 0.15, radiusY: 0.13, centerY: 0.42, tiltSpread: 14 };
    case 'full-celebration':
      return { radiusX: 0.24, radiusY: 0.16, centerY: 0.4, tiltSpread: 26 };
    case 'classic-rounded':
    default:
      return { radiusX: 0.19, radiusY: 0.14, centerY: 0.41, tiltSpread: 20 };
  }
}

/**
 * Expands flower selections into depth-ordered, naturally overlapping bouquet layers
 * whose stems converge cleanly toward the wrapping collar.
 */
export function composeBouquetLayers(
  selections: readonly BouquetSelection[],
  arrangement: ArrangementId,
): ComposedFlowerLayer[] {
  const expanded: BouquetFlowerAsset[] = [];
  for (const sel of selections) {
    const asset = BOUQUET_FLOWERS.find((f) => f.id === sel.flowerId);
    if (!asset || sel.quantity <= 0) continue;
    for (let q = 0; q < sel.quantity; q++) {
      expanded.push(asset);
    }
  }

  if (expanded.length === 0) {
    return [];
  }

  // Sort greenery & fillers to the back, focal blooms to the front
  const back = expanded.filter((a) => a.isFillerOrGreenery);
  const front = expanded.filter((a) => !a.isFillerOrGreenery);
  const ordered = [...back, ...front];

  const cfg = getArrangementSpread(arrangement);
  const goldenAngle = 2.399963229728653;
  const total = ordered.length;

  return ordered.map((asset, idx) => {
    const isBack = Boolean(asset.isFillerOrGreenery);
    const t = total === 1 ? 0 : idx / (total - 1);
    const angle = idx * goldenAngle - Math.PI * 0.5;
    const radial = total === 1 ? 0 : isBack ? 0.72 + (idx % 3) * 0.12 : 0.22 + Math.sqrt(t) * 0.72;

    const xNorm = 0.5 + Math.cos(angle) * cfg.radiusX * radial;
    const yNorm = cfg.centerY + Math.sin(angle) * cfg.radiusY * radial - (isBack ? 0.05 : 0);
    const rotationDeg = ((xNorm - 0.5) / Math.max(0.05, cfg.radiusX)) * cfg.tiltSpread;
    const scale = asset.defaultScale * (isBack ? 1.06 : 0.94 + (1 - Math.abs(xNorm - 0.5) * 1.4) * 0.12);

    return {
      key: `${asset.id}-${idx}`,
      asset,
      xNorm: Math.min(0.84, Math.max(0.16, xNorm)),
      yNorm: Math.min(0.62, Math.max(0.16, yNorm)),
      rotationDeg,
      scale,
      zIndex: isBack ? idx + 1 : back.length + idx + 10,
    };
  });
}

