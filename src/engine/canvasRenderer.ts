import type { ColorGradingSettings } from '../types/aurora';
import type {
  AsciiGrid,
  CanvasExtensionHook,
  FrameContext,
  PointerState,
} from '../types/experience';
import type { EyebrowGeometry, EyeGeometry, FaceAnalysisResult } from '../types/facial';
import type { ParticlePool } from '../types/particle';
import { computeGridGeometry, type GridGeometry } from './asciiEngine';
import { PureAsciiLayerCache, renderPureAsciiGlyphs } from './asciiGlyphRenderer';
import { renderAuroraGlyphs } from './auroraAnimator';
import { clampGazeDisplacement } from './faceGeometry';
import type { AuroraGlyphPool } from './glyphDisplacement';
import { renderParticlePool } from './particleRenderer';
import type { PureAsciiGrid } from './pureAsciiEngine';

export interface ViewportSize {
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
}

interface AmbientMote {
  readonly xNorm: number;
  readonly yNorm: number;
  readonly radius: number;
  readonly speed: number;
  readonly phase: number;
  readonly alpha: number;
}

const AMBIENT_MOTES: readonly AmbientMote[] = Array.from({ length: 18 }, (_, i) => ({
  xNorm: ((i * 37) % 100) / 100,
  yNorm: ((i * 53 + 19) % 100) / 100,
  radius: 0.7 + (i % 3) * 0.45,
  speed: 0.00018 + (i % 4) * 0.00006,
  phase: i * 1.17,
  alpha: 0.08 + (i % 3) * 0.05,
}));

/**
 * HiDPI-aware 2D canvas renderer supporting original photograph rendering,
 * high-detail Canvas 2D ASCII rendering, hybrid transitions, ambient illumination,
 * and ordered Phase 03+ extension hooks.
 */
export class PortraitCanvasRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private image: CanvasImageSource | null = null;
  private sourceDimensions: { width: number; height: number } = { width: 0, height: 0 };
  private asciiGrid: AsciiGrid | null = null;
  private gridGeometry: GridGeometry | null = null;
  private pureAsciiGrid: PureAsciiGrid | null = null;
  private pureAsciiGeometry: GridGeometry | null = null;
  private readonly pureLayerCache = new PureAsciiLayerCache();
  private auroraPool: AuroraGlyphPool | null = null;
  private auroraFontSize = 6;
  private auroraGlyphLuminance = 1.14;
  private auroraGlowIntensity = 0.38;
  private photoColorFilter = 'none';
  private particlePool: ParticlePool | null = null;
  private particleBaseSize = 2;
  private particleSizeScale = 1;
  private lastFrameUsedRasterDraw = false;
  private maxDpr = 2;
  private viewport: ViewportSize = { width: 1, height: 1, dpr: 1 };
  private hooks: CanvasExtensionHook[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  public setMaxDpr(maxDpr: number): void {
    this.maxDpr = Math.min(Math.max(maxDpr, 1), 2.5);
  }

  public resize(width: number, height: number, dpr = 1): void {
    const safeWidth = Math.max(1, Math.floor(width));
    const safeHeight = Math.max(1, Math.floor(height));
    const safeDpr = Math.min(Math.max(dpr, 1), this.maxDpr);

    this.viewport = { width: safeWidth, height: safeHeight, dpr: safeDpr };
    this.canvas.width = Math.round(safeWidth * safeDpr);
    this.canvas.height = Math.round(safeHeight * safeDpr);

    if (this.ctx) {
      this.ctx.setTransform(safeDpr, 0, 0, safeDpr, 0, 0);
    }
  }

  public getViewport(): ViewportSize {
    return this.viewport;
  }

  public setImage(image: HTMLImageElement | null): void {
    this.image = image;
    this.sourceDimensions = image
      ? { width: image.naturalWidth, height: image.naturalHeight }
      : { width: 0, height: 0 };
  }

  public setCompositedSource(
    source: CanvasImageSource | null,
    width: number,
    height: number,
  ): void {
    this.image = source;
    this.sourceDimensions = { width, height };
  }

  public setAsciiGrid(grid: AsciiGrid | null, geometry: GridGeometry | null): void {
    this.asciiGrid = grid;
    this.gridGeometry = geometry;
  }

  public setPureAsciiGrid(
    grid: PureAsciiGrid | null,
    geometry: GridGeometry | null,
  ): void {
    this.pureAsciiGrid = grid;
    this.pureAsciiGeometry = geometry;
  }

  public setParticlePool(
    pool: ParticlePool | null,
    baseSize = 2,
    sizeScale = 1,
  ): void {
    this.particlePool = pool;
    this.particleBaseSize = baseSize;
    this.particleSizeScale = sizeScale;
  }

  public setAuroraPool(
    pool: AuroraGlyphPool | null,
    fontSizePx: number,
    glyphLuminance: number,
    glowIntensity: number,
  ): void {
    this.auroraPool = pool;
    this.auroraFontSize = fontSizePx;
    this.auroraGlyphLuminance = glyphLuminance;
    this.auroraGlowIntensity = glowIntensity;
  }

  public setPhotoColorGrading(settings: ColorGradingSettings): void {
    const bright = Math.max(0.75, 1 + settings.brightness + settings.shadowLift * 0.65);
    const sat = Math.max(0.5, settings.saturation + settings.vibrance * 0.35);
    const con = Math.max(0.75, settings.contrast);
    this.photoColorFilter = `brightness(${bright.toFixed(2)}) contrast(${con.toFixed(2)}) saturate(${sat.toFixed(2)})`;
  }

  public getLastFrameUsedRasterDraw(): boolean {
    return this.lastFrameUsedRasterDraw;
  }

  public registerHook(hook: CanvasExtensionHook): void {
    this.hooks = [...this.hooks.filter((existing) => existing.id !== hook.id), hook].sort(
      (a, b) => a.order - b.order,
    );
  }

  public unregisterHook(id: string): void {
    this.hooks = this.hooks.filter((hook) => hook.id !== id);
  }

  public getHooks(): readonly CanvasExtensionHook[] {
    return this.hooks;
  }

  public render(frame: FrameContext): void {
    if (!this.ctx) {
      return;
    }

    const { ctx } = this;
    const { width, height } = this.viewport;

    ctx.save();
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, width, height);

    this.drawAmbientWarmth(ctx, width, height, frame.pointer);

    for (const hook of this.hooks) {
      hook.onBeforeRender?.(ctx, frame);
    }

    const breatheScale = frame.reducedMotion
      ? 1
      : 1 + Math.sin(frame.elapsedMs * 0.00055) * 0.004;

    const isPureAsciiFinal = frame.renderMode === 'pure-ascii' && frame.asciiMix >= 0.99;
    const particleMix = Math.min(1, Math.max(0, frame.particleMix ?? 0));
    const baseOpacity = Math.max(0, 1 - particleMix * 0.92);

    if (isPureAsciiFinal) {
      // PURE ASCII: strictly zero raster photograph drawing; only fillText()-built glyph layer
      this.lastFrameUsedRasterDraw = false;
      if (baseOpacity > 0.02 && this.pureAsciiGrid && this.pureAsciiGeometry) {
        if (this.viewport.width > 1 && this.viewport.dpr >= 1 && typeof document !== 'undefined') {
          this.pureLayerCache.renderToDisplay(
            ctx,
            this.pureAsciiGrid,
            this.pureAsciiGeometry,
            width,
            height,
            this.viewport.dpr,
            breatheScale,
            baseOpacity,
            frame.elapsedMs,
            frame.reducedMotion,
            frame.pointer,
          );
        } else {
          renderPureAsciiGlyphs(
            ctx,
            this.pureAsciiGrid,
            this.pureAsciiGeometry,
            width,
            height,
            breatheScale,
            baseOpacity,
          );
        }
      }
    } else {
      const photoAlpha = Math.max(0, 1 - frame.asciiMix * 0.62) * baseOpacity;
      if (
        photoAlpha > 0.01 &&
        this.image &&
        this.sourceDimensions.width > 0 &&
        this.sourceDimensions.height > 0
      ) {
        this.lastFrameUsedRasterDraw = true;
        this.drawPortraitPhoto(
          ctx,
          this.image,
          this.sourceDimensions.width,
          this.sourceDimensions.height,
          width,
          height,
          breatheScale,
          photoAlpha,
        );
      } else {
        this.lastFrameUsedRasterDraw = false;
      }

      if (frame.asciiMix > 0.01 && baseOpacity > 0.02) {
        if (frame.renderMode === 'pure-ascii' && this.pureAsciiGrid && this.pureAsciiGeometry) {
          renderPureAsciiGlyphs(
            ctx,
            this.pureAsciiGrid,
            this.pureAsciiGeometry,
            width,
            height,
            breatheScale,
            frame.asciiMix * baseOpacity,
          );
        } else if (this.asciiGrid) {
          const geometry =
            this.gridGeometry ??
            computeGridGeometry(
              width,
              height,
              frame.portrait.dimensions.width,
              frame.portrait.dimensions.height,
              'high',
              width < 640,
            );
          this.drawAsciiGrid(
            ctx,
            this.asciiGrid,
            geometry,
            width,
            height,
            breatheScale,
            frame.asciiMix * baseOpacity,
          );
        }
      }
    }

    if (this.auroraPool && this.auroraPool.count > 0 && baseOpacity > 0.05) {
      const auroraAlpha =
        frame.renderMode === 'photo'
          ? 0.42 * baseOpacity
          : frame.renderMode === 'hybrid'
            ? 0.72 * baseOpacity
            : baseOpacity;
      renderAuroraGlyphs(
        ctx,
        this.auroraPool,
        width,
        height,
        frame.portrait.dimensions.width / frame.portrait.dimensions.height,
        this.auroraFontSize,
        this.auroraGlyphLuminance,
        this.auroraGlowIntensity,
        auroraAlpha,
      );
    }

    if (particleMix > 0.01 && this.particlePool && this.particlePool.count > 0) {
      renderParticlePool(
        ctx,
        this.particlePool,
        width,
        height,
        frame.portrait.dimensions.width / frame.portrait.dimensions.height,
        frame.renderMode,
        particleMix,
        this.particleBaseSize,
        this.particleSizeScale,
      );
    }

    if (!frame.reducedMotion) {
      this.drawAmbientMotes(ctx, width, height, frame.elapsedMs);
    }

    this.drawVignette(ctx, width, height);

    if (
      frame.faceAnalysis &&
      frame.facialCalibration &&
      (frame.facialCalibration.showLandmarksOverlay ||
        frame.facialCalibration.showEyeRegionOverlay)
    ) {
      this.drawFacialOverlays(
        ctx,
        frame.faceAnalysis,
        frame,
        width,
        height,
        breatheScale,
      );
    }

    for (const hook of this.hooks) {
      hook.onAfterRender?.(ctx, frame);
    }

    ctx.restore();
  }

  public dispose(): void {
    for (const hook of this.hooks) {
      hook.dispose?.();
    }
    this.hooks = [];
    this.image = null;
    this.asciiGrid = null;
    this.gridGeometry = null;
    this.pureAsciiGrid = null;
    this.pureAsciiGeometry = null;
    this.pureLayerCache.dispose();
    this.particlePool = null;
  }

  private drawAmbientWarmth(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    pointer: PointerState,
  ): void {
    const cx = width * 0.5 + (pointer.active ? pointer.x * width * 0.06 : 0);
    const cy = height * 0.48 + (pointer.active ? pointer.y * height * 0.05 : 0);
    const radius = Math.max(width, height) * 0.55;

    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    glow.addColorStop(0, 'rgba(216, 199, 168, 0.085)');
    glow.addColorStop(0.55, 'rgba(242, 240, 234, 0.035)');
    glow.addColorStop(1, 'rgba(5, 5, 5, 0)');

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }

  private drawPortraitPhoto(
    ctx: CanvasRenderingContext2D,
    image: CanvasImageSource,
    srcWidth: number,
    srcHeight: number,
    viewWidth: number,
    viewHeight: number,
    breatheScale: number,
    alpha: number,
  ): void {
    const imgAspect = srcWidth / srcHeight;
    const viewAspect = viewWidth / viewHeight;

    let drawWidth: number;
    let drawHeight: number;
    if (viewAspect > imgAspect) {
      drawHeight = viewHeight;
      drawWidth = drawHeight * imgAspect;
    } else {
      drawWidth = viewWidth;
      drawHeight = drawWidth / imgAspect;
    }

    const scaledWidth = drawWidth * breatheScale;
    const scaledHeight = drawHeight * breatheScale;
    const offsetX = (viewWidth - scaledWidth) / 2;
    const offsetY = (viewHeight - scaledHeight) / 2;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (this.photoColorFilter !== 'none') {
      ctx.filter = this.photoColorFilter;
    }
    ctx.drawImage(image, offsetX, offsetY, scaledWidth, scaledHeight);
    ctx.filter = 'none';
    ctx.restore();
  }

  private drawAsciiGrid(
    ctx: CanvasRenderingContext2D,
    grid: AsciiGrid,
    geometry: GridGeometry,
    viewWidth: number,
    viewHeight: number,
    breatheScale: number,
    alpha: number,
  ): void {
    const { cols, rows, cellWidth, cellHeight, drawWidth, drawHeight } = geometry;
    const scaledW = drawWidth * breatheScale;
    const scaledH = drawHeight * breatheScale;
    const startX = (viewWidth - scaledW) / 2;
    const startY = (viewHeight - scaledH) / 2;
    const stepX = cellWidth * breatheScale;
    const stepY = cellHeight * breatheScale;
    const fontSize = Math.max(3.5, stepY * 1.02);

    ctx.save();
    ctx.font = `600 ${fontSize.toFixed(2)}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let lastStyle = '';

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

        const rq = grid.r[idx] & 0xfc;
        const gq = grid.g[idx] & 0xfc;
        const bq = grid.b[idx] & 0xfc;
        const tonalCurve = Math.pow(lumaNorm, 0.74);
        const cellAlpha = Math.min(1, (0.56 + tonalCurve * 0.44) * alpha);
        const style = `rgba(${rq},${gq},${bq},${cellAlpha.toFixed(2)})`;
        if (style !== lastStyle) {
          ctx.fillStyle = style;
          lastStyle = style;
        }

        const px = startX + (col + 0.5) * stepX;
        ctx.fillText(ch, px, py);
      }
    }

    ctx.restore();
  }

  private drawAmbientMotes(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    elapsedMs: number,
  ): void {
    ctx.save();
    for (const mote of AMBIENT_MOTES) {
      const driftY = (mote.yNorm - elapsedMs * mote.speed * 0.08 + 10) % 1;
      const driftX =
        mote.xNorm + Math.sin(elapsedMs * mote.speed + mote.phase) * 0.015;
      const pulse = 0.65 + 0.35 * Math.sin(elapsedMs * 0.001 + mote.phase);

      ctx.fillStyle = `rgba(216, 199, 168, ${(mote.alpha * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(driftX * width, driftY * height, mote.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawVignette(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
  ): void {
    const vignette = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.42,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.78,
    );
    vignette.addColorStop(0, 'rgba(5, 5, 5, 0)');
    vignette.addColorStop(1, 'rgba(5, 5, 5, 0.22)');

    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  }

  private drawFacialOverlays(
    ctx: CanvasRenderingContext2D,
    analysis: FaceAnalysisResult,
    frame: FrameContext,
    viewWidth: number,
    viewHeight: number,
    breatheScale: number,
  ): void {
    const imgAspect =
      frame.portrait.dimensions.width / frame.portrait.dimensions.height;
    const viewAspect = viewWidth / viewHeight;
    let drawW: number;
    let drawH: number;
    if (viewAspect > imgAspect) {
      drawH = viewHeight;
      drawW = drawH * imgAspect;
    } else {
      drawW = viewWidth;
      drawH = drawW / imgAspect;
    }
    const scaledW = drawW * breatheScale;
    const scaledH = drawH * breatheScale;
    const ox = (viewWidth - scaledW) / 2;
    const oy = (viewHeight - scaledH) / 2;

    const showLandmarks = frame.facialCalibration?.showLandmarksOverlay ?? false;
    const showRegions = frame.facialCalibration?.showEyeRegionOverlay ?? false;
    const gaze = frame.gaze ?? { x: 0, y: 0, targetX: 0, targetY: 0, state: 'IDLE' };
    const maxDisp = frame.facialCalibration?.maxDisplacement ?? 0.75;

    const drawEyeOverlay = (eye: EyeGeometry | null) => {
      if (!eye) return;
      if (showRegions) {
        ctx.strokeStyle = 'rgba(216, 199, 168, 0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(
          ox + eye.bounds.minX * scaledW,
          oy + eye.bounds.minY * scaledH,
          eye.bounds.width * scaledW,
          eye.bounds.height * scaledH,
        );
      }
      if (showLandmarks) {
        ctx.strokeStyle = 'rgba(242, 240, 234, 0.78)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        eye.contour.forEach((pt, idx) => {
          const px = ox + pt.x * scaledW;
          const py = oy + pt.y * scaledH;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.stroke();

        const { dx, dy } = clampGazeDisplacement(gaze.x, gaze.y, eye, maxDisp);
        const ix = ox + (eye.irisCenter.x + dx) * scaledW;
        const iy = oy + (eye.irisCenter.y + dy) * scaledH;
        ctx.strokeStyle = 'rgba(216, 199, 168, 0.9)';
        ctx.beginPath();
        ctx.arc(ix, iy, Math.max(2, eye.irisRadius * scaledW), 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const drawBrowOverlay = (brow: EyebrowGeometry | null) => {
      if (!brow || !showLandmarks) return;
      ctx.strokeStyle = 'rgba(216, 199, 168, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      brow.points.forEach((pt, idx) => {
        const px = ox + pt.x * scaledW;
        const py = oy + pt.y * scaledH;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    };

    ctx.save();
    drawEyeOverlay(analysis.leftEye);
    drawEyeOverlay(analysis.rightEye);
    drawBrowOverlay(analysis.leftEyebrow);
    drawBrowOverlay(analysis.rightEyebrow);
    ctx.restore();
  }
}
