import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from './App';
import { LoveSnowfall } from './components/LoveSnowfall';
import {
  getStickersForSection,
  YALINI_STICKER_ASSETS,
  YALINI_STICKERS,
} from './config/yaliniStickers';

describe('HER.exe — Everywhere Yalini & Love Snowfall', () => {
  it('maps all nine original photographs to local PNG sticker assets cleanly', () => {
    const entries = Object.entries(YALINI_STICKER_ASSETS);
    expect(entries).toHaveLength(9);
    for (const [, path] of entries) {
      expect(path).toMatch(/^\/assets\/stickers\/sticker-\d{2}-.*\.png$/);
    }

    expect(YALINI_STICKERS.length).toBeGreaterThanOrEqual(10);
    expect(getStickersForSection('hero').length).toBeGreaterThan(0);
    expect(getStickersForSection('finale').length).toBeGreaterThan(0);
  });

  it('opens and closes the photo lightbox when tapping an interactive sticker', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    const stickerBtn = screen.getByRole('button', {
      name: /Inspect photo sticker: Primary Portrait/i,
    });
    await user.click(stickerBtn);

    expect(
      screen.getByRole('dialog', { name: /Original photograph: Primary Portrait/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close photo lightbox' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('cleans up LoveSnowfall animation frame on unmount and supports reducedMotion', () => {
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');
    const { unmount } = render(<LoveSnowfall reducedMotion={false} />);
    unmount();
    expect(cancelSpy).toHaveBeenCalled();

    const { unmount: unmountReduced } = render(<LoveSnowfall reducedMotion />);
    unmountReduced();
    cancelSpy.mockRestore();
  });
});

