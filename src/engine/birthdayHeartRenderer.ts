import {
  BIRTHDAY_HEART_COLORS,
  BIRTHDAY_HEART_PALETTE,
} from '../config/birthdayHeartConfig';
import type { HeartParticlePool } from './birthdayHeartParticles';

export interface HeartRenderResult {
  readonly renderedCount: number;
  readonly usedSvgOrImageHeart: false;
}

/**
 * Renders the Red ASCII Galaxy Heart strictly via Canvas 2D fillText() glyphs,
 * batched by colour shade for smooth 60-120 FPS performance.
 */
export function renderHeartParticles(
  ctx: CanvasRenderingContext2D,
  pool: HeartParticlePool,
  viewWidth: number,
  viewHeight: number,
  glowStrength = 1,
): HeartRenderResult {
  const safeW = Math.max(1, viewWidth);
  const safeH = Math.max(1, viewHeight);

  ctx.save();
  ctx.fillStyle = '#060306';
  ctx.fillRect(0, 0, safeW, safeH);

  // Soft crimson ambient radiance behind the converging heart
  if (typeof ctx.createRadialGradient === 'function' && glowStrength > 0.05) {
    const cx = safeW * 0.5;
    const cy = safeH * 0.45;
    const rad = Math.min(safeW, safeH) * 0.48;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    glow.addColorStop(0, `rgba(240, 45, 58, ${(0.2 * glowStrength).toFixed(3)})`);
    glow.addColorStop(0.55, `rgba(184, 20, 44, ${(0.08 * glowStrength).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(6, 3, 6, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, safeW, safeH);
  }

  const heartScale = Math.min(safeW * 0.42, safeH * 0.34);
  const centerX = safeW * 0.5;
  const centerY = safeH * 0.43;
  const baseFontPx = safeW < 640 ? 9.5 : 11.5;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let renderedCount = 0;

  // Batch by colour index (5 shades) to minimize fillStyle state changes
  for (let cIdx = 0; cIdx < BIRTHDAY_HEART_COLORS.length; cIdx++) {
    ctx.fillStyle = BIRTHDAY_HEART_COLORS[cIdx];
    for (let i = 0; i < pool.count; i++) {
      if (pool.colorIndex[i] !== cIdx) continue;

      const px = centerX + pool.x[i] * heartScale;
      const py = centerY + pool.y[i] * heartScale;
      if (px < -24 || px > safeW + 24 || py < -24 || py > safeH + 24) {
        continue;
      }

      const fontPx = Math.max(7, baseFontPx * pool.sizeScale[i]);
      ctx.font = `600 ${fontPx.toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.globalAlpha = pool.alpha[i];
      ctx.fillText(BIRTHDAY_HEART_PALETTE[pool.glyphIndex[i]], px, py);
      renderedCount++;
    }
  }

  ctx.restore();
  return {
    renderedCount,
    usedSvgOrImageHeart: false,
  };
}

