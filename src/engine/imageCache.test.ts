import { afterEach, describe, expect, it } from 'vitest';
import { PortraitImageCache } from './imageCache';

describe('PortraitImageCache', () => {
  const OriginalImage = globalThis.Image;

  afterEach(() => {
    globalThis.Image = OriginalImage;
  });

  it('caches loaded images and avoids duplicate decodes', async () => {
    let createdCount = 0;
    class MockImage {
      public decoding = '';
      public onload: (() => void) | null = null;
      public onerror: (() => void) | null = null;
      private _src = '';

      constructor() {
        createdCount++;
      }

      set src(value: string) {
        this._src = value;
        queueMicrotask(() => this.onload?.());
      }
      get src() {
        return this._src;
      }
    }

    globalThis.Image = MockImage as unknown as typeof Image;
    const cache = new PortraitImageCache();

    const first = await cache.load('/assets/portrait/photo-05-primary-portrait.jpg');
    const second = await cache.load('/assets/portrait/photo-05-primary-portrait.jpg');

    expect(first).toBe(second);
    expect(createdCount).toBe(1);
    cache.clear();
  });

  it('rejects cleanly when an image fails to load', async () => {
    class FailingImage {
      public decoding = '';
      public onload: (() => void) | null = null;
      public onerror: (() => void) | null = null;
      set src(_value: string) {
        queueMicrotask(() => this.onerror?.());
      }
    }

    globalThis.Image = FailingImage as unknown as typeof Image;
    const cache = new PortraitImageCache();

    await expect(cache.load('/assets/portrait/missing.jpg')).rejects.toThrow(
      /Unable to load portrait asset/,
    );
  });
});
