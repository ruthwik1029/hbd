/**
 * Decodes and caches local portrait HTMLImageElements by path
 * so switching between the nine photographs never re-decodes an asset.
 */
export class PortraitImageCache {
  private readonly cache = new Map<string, HTMLImageElement>();
  private readonly inflight = new Map<string, Promise<HTMLImageElement>>();

  public getCached(path: string): HTMLImageElement | null {
    return this.cache.get(path) ?? null;
  }

  public async load(path: string): Promise<HTMLImageElement> {
    const cached = this.cache.get(path);
    if (cached) {
      return cached;
    }

    const existingPromise = this.inflight.get(path);
    if (existingPromise) {
      return existingPromise;
    }

    const promise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';

      img.onload = () => {
        this.inflight.delete(path);
        this.cache.set(path, img);
        resolve(img);
      };

      img.onerror = () => {
        this.inflight.delete(path);
        reject(new Error(`Unable to load portrait asset at ${path}`));
      };

      img.src = path;
    });

    this.inflight.set(path, promise);
    return promise;
  }

  public clear(): void {
    this.cache.clear();
    this.inflight.clear();
  }
}

export const portraitImageCache = new PortraitImageCache();

