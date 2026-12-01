import { describe, expect, it, vi } from 'vitest';
import { renderPureAsciiGlyphs } from './asciiGlyphRenderer';
import { computePureAsciiGeometry } from './pureAsciiEngine';

describe('asciiGlyphRenderer', () => {
  it('renders Pure ASCII glyphs strictly via fillText without ever calling drawImage', () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const drawImageSpy = vi.spyOn(ctx, 'drawImage');
    const fillTextSpy = vi.spyOn(ctx, 'fillText');

    const geometry = computePureAsciiGeometry(800, 450, 1280, 720, 'balanced', false);
    const total = geometry.cols * geometry.rows;
    const luma = new Uint8Array(total).fill(180);
    const r = new Uint8Array(total).fill(212);
    const g = new Uint8Array(total).fill(140);
    const b = new Uint8Array(total).fill(96);
    const chars = '*'.repeat(total);

    const result = renderPureAsciiGlyphs(
      ctx,
      {
        cols: geometry.cols,
        rows: geometry.rows,
        chars,
        luma,
        r,
        g,
        b,
        paletteId: 'mixed',
      },
      geometry,
      800,
      450,
      1,
      1,
    );

    expect(result.usedRasterDraw).toBe(false);
    expect(result.glyphCountDrawn).toBe(total);
    expect(drawImageSpy).not.toHaveBeenCalled();
    expect(fillTextSpy).toHaveBeenCalledTimes(total);
    expect(ctx.fillStyle).toContain('rgba(212,140,96,');
  });
});

