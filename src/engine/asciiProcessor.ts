import type {
  AsciiGrid,
  AsciiPaletteId,
  PortraitAsset,
} from '../types/experience';
import {
  sampleRgbaToAsciiGrid,
  type AsciiWorkerRequest,
  type AsciiWorkerResponse,
} from './asciiEngine';

const MAX_GRID_CACHE_ENTRIES = 27;

/**
 * Extracts RGBA pixel data from an HTMLImageElement and converts it into an AsciiGrid,
 * using a dedicated Web Worker when available and caching results by geometry & palette.
 */
export class AsciiProcessor {
  private worker: Worker | null = null;
  private nextRequestId = 1;
  private readonly pending = new Map<
    number,
    { resolve: (grid: AsciiGrid) => void; reject: (err: Error) => void }
  >();
  private readonly gridCache = new Map<string, AsciiGrid>();
  private scratchCanvas: HTMLCanvasElement | null = null;

  constructor() {
    if (typeof Worker !== 'undefined') {
      try {
        this.worker = new Worker(new URL('./asciiWorker.ts', import.meta.url), {
          type: 'module',
        });
        this.worker.onmessage = (event: MessageEvent<AsciiWorkerResponse>) => {
          const entry = this.pending.get(event.data.requestId);
          if (entry) {
            this.pending.delete(event.data.requestId);
            entry.resolve(event.data.grid);
          }
        };
        this.worker.onerror = () => {
          // Fall back to synchronous processing if worker fails to initialize
          this.terminateWorker();
        };
      } catch {
        this.worker = null;
      }
    }
  }

  public getCachedGrid(
    portraitId: string,
    cols: number,
    rows: number,
    paletteId: AsciiPaletteId,
    enhanceDetail = true,
  ): AsciiGrid | null {
    return (
      this.gridCache.get(
        this.makeKey(portraitId, cols, rows, paletteId, enhanceDetail),
      ) ?? null
    );
  }

  public async processPortrait(
    image: HTMLImageElement,
    portrait: PortraitAsset,
    cols: number,
    rows: number,
    paletteId: AsciiPaletteId,
    enhanceDetail = true,
  ): Promise<AsciiGrid> {
    const key = this.makeKey(portrait.id, cols, rows, paletteId, enhanceDetail);
    const cached = this.gridCache.get(key);
    if (cached) {
      return cached;
    }

    const sampleW = Math.min(image.naturalWidth || portrait.dimensions.width, cols * 2);
    const sampleH = Math.min(image.naturalHeight || portrait.dimensions.height, rows * 2);
    const rgba = this.extractRgba(image, sampleW, sampleH);

    if (!rgba) {
      throw new Error('Unable to extract pixel buffer from portrait image.');
    }

    let grid: AsciiGrid;
    if (this.worker) {
      try {
        grid = await this.runInWorker(
          rgba,
          sampleW,
          sampleH,
          cols,
          rows,
          paletteId,
          portrait,
          enhanceDetail,
        );
      } catch {
        grid = sampleRgbaToAsciiGrid(
          rgba,
          sampleW,
          sampleH,
          cols,
          rows,
          paletteId,
          portrait.processing,
          { enhanceDetail },
        );
      }
    } else {
      grid = sampleRgbaToAsciiGrid(
        rgba,
        sampleW,
        sampleH,
        cols,
        rows,
        paletteId,
        portrait.processing,
        { enhanceDetail },
      );
    }

    this.storeInCache(key, grid);
    return grid;
  }

  /**
   * Samples a live composited canvas (with active eye gaze/blink/eyebrow state)
   * into an AsciiGrid without polluting the static portrait cache.
   */
  public async processLiveCanvas(
    sourceCanvas: HTMLCanvasElement,
    portrait: PortraitAsset,
    cols: number,
    rows: number,
    paletteId: AsciiPaletteId,
    enhanceDetail = true,
  ): Promise<AsciiGrid> {
    const sampleW = Math.min(sourceCanvas.width || portrait.dimensions.width, cols * 2);
    const sampleH = Math.min(sourceCanvas.height || portrait.dimensions.height, rows * 2);
    const rgba = this.extractRgba(sourceCanvas, sampleW, sampleH);

    if (!rgba) {
      throw new Error('Unable to extract pixel buffer from composited canvas.');
    }

    if (this.worker) {
      try {
        return await this.runInWorker(
          rgba,
          sampleW,
          sampleH,
          cols,
          rows,
          paletteId,
          portrait,
          enhanceDetail,
        );
      } catch {
        // Fall through to synchronous sampling
      }
    }

    return sampleRgbaToAsciiGrid(
      rgba,
      sampleW,
      sampleH,
      cols,
      rows,
      paletteId,
      portrait.processing,
      { enhanceDetail },
    );
  }

  public dispose(): void {
    this.terminateWorker();
    this.gridCache.clear();
    this.scratchCanvas = null;
  }

  private extractRgba(
    image: CanvasImageSource,
    width: number,
    height: number,
  ): Uint8ClampedArray | null {
    if (typeof document === 'undefined') {
      return null;
    }
    if (!this.scratchCanvas) {
      this.scratchCanvas = document.createElement('canvas');
    }
    this.scratchCanvas.width = Math.max(1, width);
    this.scratchCanvas.height = Math.max(1, height);

    const ctx = this.scratchCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return null;
    }

    ctx.clearRect(0, 0, this.scratchCanvas.width, this.scratchCanvas.height);
    ctx.drawImage(image, 0, 0, this.scratchCanvas.width, this.scratchCanvas.height);
    const imageData = ctx.getImageData(
      0,
      0,
      this.scratchCanvas.width,
      this.scratchCanvas.height,
    );
    return imageData.data;
  }

  private runInWorker(
    rgba: Uint8ClampedArray,
    srcWidth: number,
    srcHeight: number,
    cols: number,
    rows: number,
    paletteId: AsciiPaletteId,
    portrait: PortraitAsset,
    enhanceDetail: boolean,
  ): Promise<AsciiGrid> {
    return new Promise((resolve, reject) => {
      if (!this.worker) {
        reject(new Error('Worker unavailable'));
        return;
      }
      const requestId = this.nextRequestId++;
      this.pending.set(requestId, { resolve, reject });

      const copy = new Uint8ClampedArray(rgba);
      const message: AsciiWorkerRequest = {
        requestId,
        rgbaBuffer: copy.buffer,
        srcWidth,
        srcHeight,
        cols,
        rows,
        paletteId,
        profile: portrait.processing,
        enhanceDetail,
      };
      this.worker.postMessage(message, [copy.buffer]);
    });
  }

  private storeInCache(key: string, grid: AsciiGrid): void {
    if (this.gridCache.size >= MAX_GRID_CACHE_ENTRIES) {
      const oldestKey = this.gridCache.keys().next().value;
      if (oldestKey) {
        this.gridCache.delete(oldestKey);
      }
    }
    this.gridCache.set(key, grid);
  }

  private makeKey(
    portraitId: string,
    cols: number,
    rows: number,
    paletteId: AsciiPaletteId,
    enhanceDetail: boolean,
  ): string {
    return `${portraitId}:${cols}x${rows}:${paletteId}:${enhanceDetail ? '1' : '0'}`;
  }

  private terminateWorker(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    for (const entry of this.pending.values()) {
      entry.reject(new Error('ASCII worker terminated'));
    }
    this.pending.clear();
  }
}

