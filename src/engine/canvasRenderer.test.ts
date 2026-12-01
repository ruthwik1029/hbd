import { describe, expect, it, vi } from 'vitest';
import { getPrimaryPortrait } from '../config/portraits';
import type { AsciiGrid, CanvasExtensionHook, FrameContext } from '../types/experience';
import { computeGridGeometry } from './asciiEngine';
import { PortraitCanvasRenderer } from './canvasRenderer';

describe('PortraitCanvasRenderer', () => {
  it('resizes backing store for HiDPI and executes extension hooks in order', () => {
    const canvas = document.createElement('canvas');
    const renderer = new PortraitCanvasRenderer(canvas);

    renderer.resize(800, 450, 2);
    expect(canvas.width).toBe(1600);
    expect(canvas.height).toBe(900);
    expect(renderer.getViewport()).toEqual({ width: 800, height: 450, dpr: 2 });

    const callOrder: string[] = [];
    const hookA: CanvasExtensionHook = {
      id: 'hook-a',
      order: 20,
      onBeforeRender: vi.fn(() => callOrder.push('before-20')),
      onAfterRender: vi.fn(() => callOrder.push('after-20')),
    };
    const hookB: CanvasExtensionHook = {
      id: 'hook-b',
      order: 10,
      onBeforeRender: vi.fn(() => callOrder.push('before-10')),
      onAfterRender: vi.fn(() => callOrder.push('after-10')),
    };

    renderer.registerHook(hookA);
    renderer.registerHook(hookB);

    const grid: AsciiGrid = {
      cols: 2,
      rows: 1,
      chars: ' @',
      luma: new Uint8Array([0, 240]),
      r: new Uint8Array([0, 240]),
      g: new Uint8Array([0, 200]),
      b: new Uint8Array([0, 180]),
      paletteId: 'minimal',
    };
    const geometry = computeGridGeometry(800, 450, 1280, 720, 'balanced', false);
    renderer.setAsciiGrid(grid, geometry);

    const frame: FrameContext = {
      timestamp: 100,
      deltaMs: 16,
      elapsedMs: 100,
      width: 800,
      height: 450,
      dpr: 2,
      reducedMotion: false,
      portrait: getPrimaryPortrait(),
      renderMode: 'ascii',
      asciiMix: 1,
      pointer: { x: 0, y: 0, active: false },
    };

    renderer.render(frame);

    expect(callOrder).toEqual(['before-10', 'before-20', 'after-10', 'after-20']);

    // Verify PURE ASCII final state never draws an HTMLImageElement photograph
    const ctx = canvas.getContext('2d')!;
    const drawImageSpy = vi.spyOn(ctx, 'drawImage');
    renderer.setPureAsciiGrid(
      {
        cols: 2,
        rows: 1,
        chars: ' *',
        luma: new Uint8Array([0, 220]),
        r: new Uint8Array([0, 220]),
        g: new Uint8Array([0, 180]),
        b: new Uint8Array([0, 150]),
        paletteId: 'mixed',
      },
      geometry,
    );
    renderer.render({
      ...frame,
      renderMode: 'pure-ascii',
      asciiMix: 1,
    });
    expect(renderer.getLastFrameUsedRasterDraw()).toBe(false);
    expect(ctx.filter).toBe('none');
    for (const call of drawImageSpy.mock.calls) {
      expect(call[0]).not.toBeInstanceOf(HTMLImageElement);
    }

    renderer.dispose();
  });
});
