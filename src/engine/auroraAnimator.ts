import type { AuroraGlyphPool } from './glyphDisplacement';

export interface AuroraRenderResult {
  readonly renderedCount: number;
  readonly usedRasterDraw: false;
}

const ALPHA_LUT = Array.from({ length: 17 }, (_, i) => (i / 16).toFixed(2));

/**
 * Renders the flowing, illuminated AURORA FLOW glyphs exclusively via fillText()
 * using the portrait's graded RGB colours and a subtle luminous highlight pass.
 */
export function renderAuroraGlyphs(
  ctx: CanvasRenderingContext2D,
  pool: AuroraGlyphPool,
  viewWidth: number,
  viewHeight: number,
  imgAspect: number,
  fontSizePx: number,
  glyphLuminance = 1.22,
  glowIntensity = 0.36,
  alpha = 1,
): AuroraRenderResult {
  if (pool.count === 0 || alpha <= 0.01) {
    return { renderedCount: 0, usedRasterDraw: false };
  }

  const viewAspect = viewWidth / Math.max(1, viewHeight);
  let drawW: number;
  let drawH: number;
  if (viewAspect > imgAspect) {
    drawH = viewHeight;
    drawW = drawH * imgAspect;
  } else {
    drawW = viewWidth;
    drawH = drawW / imgAspect;
  }
  const ox = (viewWidth - drawW) * 0.5;
  const oy = (viewHeight - drawH) * 0.5;

  ctx.save();
  ctx.font = `600 ${Math.max(3, fontSizePx).toFixed(1)}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let lastStyle = '';
  let renderedCount = 0;

  for (let i = 0; i < pool.count; i++) {
    const ch = pool.glyphs[i];
    if (!ch || ch === ' ') continue;

    const gBoost = pool.glow[i] * glowIntensity;
    if (
      gBoost < 0.025 &&
      Math.abs(pool.x[i] - pool.tx[i]) < 0.0008 &&
      Math.abs(pool.y[i] - pool.ty[i]) < 0.0008
    ) {
      continue;
    }

    // Harmonize portrait RGB with subtle luminous ivory/champagne lift during wave passage
    const r = Math.min(255, Math.round(pool.r[i] * glyphLuminance + gBoost * 54)) & 0xf8;
    const g = Math.min(255, Math.round(pool.g[i] * glyphLuminance + gBoost * 46)) & 0xf8;
    const b = Math.min(255, Math.round(pool.b[i] * glyphLuminance + gBoost * 36)) & 0xf8;
    const cellAlpha = Math.min(1, (0.48 + pool.luma[i] * 0.42 + gBoost * 0.35) * alpha);
    const alphaKey = Math.min(16, Math.max(0, Math.round(cellAlpha * 16)));

    const style = `rgba(${r},${g},${b},${ALPHA_LUT[alphaKey]})`;
    if (style !== lastStyle) {
      ctx.fillStyle = style;
      lastStyle = style;
    }

    const px = ox + pool.x[i] * drawW;
    const py = oy + pool.y[i] * drawH;
    ctx.fillText(ch, px, py);
    renderedCount++;
  }

  ctx.restore();
  return { renderedCount, usedRasterDraw: false };
}
