import type { RenderMode } from '../types/experience';
import type { ParticlePool } from '../types/particle';

export interface ParticleRenderResult {
  readonly renderedCount: number;
  readonly usedRasterDraw: false;
}

/**
 * Renders the active particle pool onto the 2D canvas across all four modes.
 * In ASCII and PURE ASCII modes, renders strictly text glyphs via fillText()
 * with zero raster image drawing.
 */
export function renderParticlePool(
  ctx: CanvasRenderingContext2D,
  pool: ParticlePool,
  viewWidth: number,
  viewHeight: number,
  imgAspect: number,
  renderMode: RenderMode,
  particleMix: number,
  baseSize: number,
  sizeScale: number,
): ParticleRenderResult {
  if (pool.count === 0 || particleMix <= 0.01) {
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

  const isGlyphMode = renderMode === 'ascii' || renderMode === 'pure-ascii';
  const effectiveSize = Math.max(1, baseSize * sizeScale);

  ctx.save();

  if (isGlyphMode) {
    const fontSize = Math.max(6, effectiveSize * 4.2);
    ctx.font = `400 ${fontSize.toFixed(1)}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let lastStyle = '';
    for (let i = 0; i < pool.count; i++) {
      const glyph = pool.glyphs[i];
      if (!glyph || glyph === ' ') continue;

      const alpha = Math.min(1, pool.alpha[i] * particleMix);
      if (alpha < 0.03) continue;

      const rq = pool.r[i] & 0xfc;
      const gq = pool.g[i] & 0xfc;
      const bq = pool.b[i] & 0xfc;
      const style = `rgba(${rq}, ${gq}, ${bq}, ${alpha.toFixed(2)})`;
      if (style !== lastStyle) {
        ctx.fillStyle = style;
        lastStyle = style;
      }

      const px = ox + pool.x[i] * drawW;
      const py = oy + pool.y[i] * drawH;
      ctx.fillText(glyph, px, py);
    }
  } else {
    for (let i = 0; i < pool.count; i++) {
      const alpha = Math.min(1, pool.alpha[i] * particleMix);
      if (alpha < 0.03) continue;

      const px = ox + pool.x[i] * drawW;
      const py = oy + pool.y[i] * drawH;
      const r = pool.size[i] * effectiveSize;

      ctx.fillStyle = `rgba(${pool.r[i]}, ${pool.g[i]}, ${pool.b[i]}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
  return {
    renderedCount: pool.count,
    usedRasterDraw: false,
  };
}

