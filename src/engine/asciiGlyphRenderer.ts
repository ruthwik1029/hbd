import type { PointerState } from '../types/experience';
import type { GridGeometry } from './asciiEngine';
import type { PureAsciiGrid } from './pureAsciiEngine';

export interface PureAsciiRenderResult {
  readonly glyphCountDrawn: number;
  readonly usedRasterDraw: false;
}

/**
 * Dedicated text-only Canvas 2D glyph renderer for PURE ASCII mode.
 * Never calls drawImage(); every visible portrait pixel is rendered
 * exclusively via fillText() on the #050505 background.
 */
export function renderPureAsciiGlyphs(
  ctx: CanvasRenderingContext2D,
  grid: PureAsciiGrid,
  geometry: GridGeometry,
  viewWidth: number,
  viewHeight: number,
  breatheScale: number,
  alpha: number,
): PureAsciiRenderResult {
  const { cols, rows, cellWidth, cellHeight, drawWidth, drawHeight } = geometry;
  const scaledW = drawWidth * breatheScale;
  const scaledH = drawHeight * breatheScale;
  const startX = (viewWidth - scaledW) / 2;
  const startY = (viewHeight - scaledH) / 2;
  const stepX = cellWidth * breatheScale;
  const stepY = cellHeight * breatheScale;
  const fontSize = Math.max(3.0, stepY * 1.04);

  ctx.save();
  ctx.font = `600 ${fontSize.toFixed(2)}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let lastStyle = '';
  let glyphCountDrawn = 0;

  for (let row = 0; row < rows; row++) {
    const py = startY + (row + 0.5) * stepY;
    const rowOffset = row * cols;

    for (let col = 0; col < cols; col++) {
      const idx = rowOffset + col;
      const ch = grid.chars[idx];
      if (!ch || ch === ' ') {
        continue;
      }

      const lumaNorm = grid.luma[idx] / 255;
      if (lumaNorm < 0.015) {
        continue;
      }

      // Single-pass RGB from computePureColorField; quantize to 4-unit steps for fast fillStyle reuse
      const rq = grid.r[idx] & 0xfc;
      const gq = grid.g[idx] & 0xfc;
      const bq = grid.b[idx] & 0xfc;
      const tonalCurve = Math.pow(lumaNorm, 0.72);
      const cellAlpha = Math.min(1, (0.58 + tonalCurve * 0.42) * alpha);
      const style = `rgba(${rq},${gq},${bq},${cellAlpha.toFixed(2)})`;
      if (style !== lastStyle) {
        ctx.fillStyle = style;
        lastStyle = style;
      }

      const px = startX + (col + 0.5) * stepX;
      ctx.fillText(ch, px, py);
      glyphCountDrawn++;
    }
  }

  ctx.restore();
  return {
    glyphCountDrawn,
    usedRasterDraw: false,
  };
}

/**
 * Caches an offscreen text-only canvas built exclusively via renderPureAsciiGlyphs()
 * so 30,000–48,000 character portraits render at 60–120 FPS. When facial deformation
 * updates only the eye/eyebrow cells, only those changed cells are re-drawn.
 */
export class PureAsciiLayerCache {
  private buffer: HTMLCanvasElement | null = null;
  private cachedGrid: PureAsciiGrid | null = null;
  private cachedGeometry: GridGeometry | null = null;
  private cachedWidth = 0;
  private cachedHeight = 0;
  private cachedDpr = 1;

  public renderToDisplay(
    ctx: CanvasRenderingContext2D,
    grid: PureAsciiGrid,
    geometry: GridGeometry,
    viewWidth: number,
    viewHeight: number,
    dpr: number,
    breatheScale: number,
    alpha: number,
    elapsedMs: number,
    reducedMotion: boolean,
    pointer: PointerState,
  ): void {
    if (typeof document === 'undefined') {
      renderPureAsciiGlyphs(
        ctx,
        grid,
        geometry,
        viewWidth,
        viewHeight,
        breatheScale,
        alpha,
      );
      return;
    }

    const needsFullRebuild =
      !this.buffer ||
      !this.cachedGrid ||
      this.cachedGeometry !== geometry ||
      this.cachedGrid.cols !== grid.cols ||
      this.cachedGrid.rows !== grid.rows ||
      this.cachedGrid.paletteId !== grid.paletteId ||
      this.cachedGrid.r !== grid.r ||
      this.cachedWidth !== viewWidth ||
      this.cachedHeight !== viewHeight ||
      this.cachedDpr !== dpr;

    if (needsFullRebuild) {
      if (!this.buffer) {
        this.buffer = document.createElement('canvas');
      }
      this.buffer.width = Math.max(1, Math.round(viewWidth * dpr));
      this.buffer.height = Math.max(1, Math.round(viewHeight * dpr));
      const bCtx = this.buffer.getContext('2d');
      if (bCtx) {
        bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        bCtx.clearRect(0, 0, viewWidth, viewHeight);
        renderPureAsciiGlyphs(bCtx, grid, geometry, viewWidth, viewHeight, 1, 1);
      }
      this.cachedGrid = grid;
      this.cachedGeometry = geometry;
      this.cachedWidth = viewWidth;
      this.cachedHeight = viewHeight;
      this.cachedDpr = dpr;
    } else if (this.cachedGrid !== grid && this.buffer) {
      // Differential patch: only redraw cells whose glyph or luminance changed (e.g. eye/brow motion)
      const prev = this.cachedGrid!;
      const bCtx = this.buffer.getContext('2d');
      if (bCtx) {
        const { cols, rows, cellWidth, cellHeight, drawWidth, drawHeight } = geometry;
        const startX = (viewWidth - drawWidth) * 0.5;
        const startY = (viewHeight - drawHeight) * 0.5;
        const fontSize = Math.max(3.0, cellHeight * 1.04);
        bCtx.save();
        bCtx.font = `600 ${fontSize.toFixed(2)}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
        bCtx.textAlign = 'center';
        bCtx.textBaseline = 'middle';

        let lastStyle = '';
        for (let row = 0; row < rows; row++) {
          const rowOffset = row * cols;
          const py = startY + (row + 0.5) * cellHeight;
          const cy = startY + row * cellHeight;
          for (let col = 0; col < cols; col++) {
            const idx = rowOffset + col;
            if (prev.chars[idx] === grid.chars[idx] && prev.luma[idx] === grid.luma[idx]) {
              continue;
            }
            const cx = startX + col * cellWidth;
            bCtx.clearRect(cx - 0.5, cy - 0.5, cellWidth + 1, cellHeight + 1);
            const ch = grid.chars[idx];
            const lumaNorm = grid.luma[idx] / 255;
            if (!ch || ch === ' ' || lumaNorm < 0.015) {
              continue;
            }
            const rq = grid.r[idx] & 0xfc;
            const gq = grid.g[idx] & 0xfc;
            const bq = grid.b[idx] & 0xfc;
            const tonalCurve = Math.pow(lumaNorm, 0.72);
            const cellAlpha = Math.min(1, 0.58 + tonalCurve * 0.42);
            const style = `rgba(${rq},${gq},${bq},${cellAlpha.toFixed(2)})`;
            if (style !== lastStyle) {
              bCtx.fillStyle = style;
              lastStyle = style;
            }
            bCtx.fillText(ch, startX + (col + 0.5) * cellWidth, py);
          }
        }
        bCtx.restore();
      }
      this.cachedGrid = grid;
    }

    if (!this.buffer) return;

    const scaledW = viewWidth * breatheScale;
    const scaledH = viewHeight * breatheScale;
    const ox = (viewWidth - scaledW) * 0.5;
    const oy = (viewHeight - scaledH) * 0.5;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(this.buffer, ox, oy, scaledW, scaledH);

    // Subtle warm cursor-proximity illumination over the glyph layer
    if (!reducedMotion && pointer.active) {
      const px = ((pointer.x + 1) * 0.5) * viewWidth;
      const py = ((pointer.y + 1) * 0.5) * viewHeight;
      const shimmerR = Math.min(viewWidth, viewHeight) * 0.16;
      const pulse = 0.045 + Math.sin(elapsedMs * 0.0024) * 0.015;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, shimmerR);
      glow.addColorStop(0, `rgba(216, 199, 168, ${pulse.toFixed(3)})`);
      glow.addColorStop(1, 'rgba(216, 199, 168, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    }

    ctx.restore();
  }

  public dispose(): void {
    this.buffer = null;
    this.cachedGrid = null;
    this.cachedGeometry = null;
  }
}
