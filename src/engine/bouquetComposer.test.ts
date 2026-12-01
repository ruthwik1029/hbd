import { describe, expect, it, vi } from 'vitest';
import {
  BOUQUET_ARRANGEMENTS,
  BOUQUET_FLOWERS,
  BOUQUET_RIBBONS,
  BOUQUET_WRAPPINGS,
} from '../config/bouquetCatalog';
import { composeBouquetLayers } from './bouquetComposer';
import { exportBouquetPng } from './bouquetExporter';

describe('BouquetComposer', () => {
  it('contains 20 local photorealistic transparent PNG flower assets', () => {
    expect(BOUQUET_FLOWERS.length).toBe(20);
    for (const f of BOUQUET_FLOWERS) {
      expect(f.imagePath).toMatch(/^\/assets\/bouquet\/.*\.png$/);
    }
  });

  it('composes depth-ordered layers across all six arrangement styles', () => {
    const selections = [
      { flowerId: 'red-rose', quantity: 2 },
      { flowerId: 'pink-peony', quantity: 1 },
      { flowerId: 'eucalyptus', quantity: 2 },
    ];

    for (const arr of BOUQUET_ARRANGEMENTS) {
      const layers = composeBouquetLayers(selections, arr.id);
      expect(layers).toHaveLength(5);
      // Greenery stays behind focal blooms
      const greenery = layers.filter((l) => l.asset.isFillerOrGreenery);
      const focal = layers.filter((l) => !l.asset.isFillerOrGreenery);
      expect(Math.max(...greenery.map((g) => g.zIndex))).toBeLessThan(
        Math.min(...focal.map((f) => f.zIndex)),
      );
    }

    expect(composeBouquetLayers([], 'classic-rounded')).toEqual([]);
  });

  it('exports a 1200x1500 PNG with wrapping, ribbon, and 18th birthday dedication', async () => {
    const layers = composeBouquetLayers(
      [{ flowerId: 'red-rose', quantity: 2 }],
      'romantic-rose',
    );
    const fillTextSpy = vi.fn();
    const toBlobSpy = vi.fn((cb: BlobCallback) => cb(new Blob(['png'], { type: 'image/png' })));
    const mockCtx = {
      createRadialGradient: () => ({ addColorStop: vi.fn() }),
      fillRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      drawImage: vi.fn(),
      ellipse: vi.fn(),
      arc: vi.fn(),
      fillText: fillTextSpy,
      fillStyle: '',
      font: '',
      textAlign: '',
      shadowColor: '',
      shadowBlur: 0,
      shadowOffsetY: 0,
    };

    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => mockCtx,
          toBlob: toBlobSpy,
        } as unknown as HTMLCanvasElement;
      }
      return origCreate(tag);
    });

    // Mock Image so loadImage resolves immediately without network
    const OrigImage = globalThis.Image;
    globalThis.Image = class {
      public naturalWidth = 300;
      public naturalHeight = 300;
      public crossOrigin = '';
      public onload: (() => void) | null = null;
      public set src(_val: string) {
        setTimeout(() => this.onload?.(), 0);
      }
    } as unknown as typeof Image;

    try {
      const blob = await exportBouquetPng(layers, BOUQUET_WRAPPINGS[0], BOUQUET_RIBBONS[0]);
      expect(blob.type).toBe('image/png');
      expect(fillTextSpy).toHaveBeenCalledWith('Made with love for Yalini — 18.', 600, 1402.5);
    } finally {
      globalThis.Image = OrigImage;
      vi.restoreAllMocks();
    }
  });
});

