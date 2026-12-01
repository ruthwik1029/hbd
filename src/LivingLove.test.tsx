import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { PhotoBurstReveal } from './components/PhotoBurstReveal';
import { YALINI_STICKER_COLLECTION, YALINI_STICKERS } from './config/yaliniStickers';

describe('HER.exe — The Living Love Experience', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('provides 30 distinct local PNG sticker compositions distributed across sections', () => {
    expect(YALINI_STICKER_COLLECTION).toHaveLength(30);
    for (const item of YALINI_STICKER_COLLECTION) {
      expect(item.assetPath).toMatch(/^\/assets\/stickers\/sticker-\d{2}-.*\.png$/);
    }
    expect(YALINI_STICKERS.length).toBeGreaterThanOrEqual(20);
  });

  it('renders PhotoBurstReveal with inspectable stickers, replay, and close', async () => {
    const user = userEvent.setup();
    const onInspect = vi.fn();
    const onReplay = vi.fn();
    const onClose = vi.fn();

    render(
      <PhotoBurstReveal
        active
        preset="romantic"
        stickerIds={['st-05', 'st-12', 'st-20']}
        title="Test Burst"
        note="You make everything brighter."
        reducedMotion
        onInspectPhoto={onInspect}
        onReplay={onReplay}
        onClose={onClose}
      />,
    );

    await user.click(screen.getByRole('button', { name: /Inspect Primary Portrait Cameo/i }));
    expect(onInspect).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Replay Burst' }));
    expect(onReplay).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Close Reveal' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('opens flower-specific FlowerReveal choreography and photo burst, with close support', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    const garden = within(
      screen.getByRole('region', { name: 'Little Flowers, Little Feelings' }),
    );
    await user.click(garden.getByRole('button', { name: /Velvet Rose/i }));

    expect(screen.getByRole('region', { name: 'Velvet Rose reveal' })).toBeInTheDocument();
    expect(screen.getByText(/Velvet Petal Bloom/i)).toBeInTheDocument();

    await user.click(garden.getByRole('button', { name: 'Close Velvet Rose reveal' }));
    expect(screen.queryByRole('region', { name: 'Velvet Rose reveal' })).not.toBeInTheDocument();
  });

  it('supports LoveNotes unfolding second messages, favourites persistence, and milestone burst', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    const notesSection = within(
      screen.getByRole('region', { name: 'Little Things I Want You to Remember' }),
    );

    await user.click(notesSection.getByRole('button', { name: /A tiny truth/i }));
    expect(
      notesSection.getByText(/Even a two-word message from you can turn an ordinary hour/i),
    ).toBeInTheDocument();

    await user.click(notesSection.getByRole('button', { name: /Save A tiny truth to favourites/i }));
    expect(notesSection.getByRole('button', { name: /Favourites \(1\)/i })).toBeInTheDocument();

    await user.click(notesSection.getByRole('button', { name: /Favourites \(1\)/i }));
    expect(
      notesSection.getByRole('button', { name: /A tiny truth.*Handwritten Card/i }),
    ).toBeInTheDocument();
    await user.click(notesSection.getByRole('button', { name: /All \(14\)/i }));

    // Explore 4 more reminders to reach the 5-reminder milestone photo burst
    await user.click(notesSection.getByRole('button', { name: 'One More Little Reminder' }));
    await user.click(notesSection.getByRole('button', { name: 'One More Little Reminder' }));
    await user.click(notesSection.getByRole('button', { name: 'One More Little Reminder' }));
    await user.click(notesSection.getByRole('button', { name: 'One More Little Reminder' }));

    expect(
      notesSection.getByText(/You Explored So Many Little Reminders/i),
    ).toBeInTheDocument();
  });

  it('supports Gift Room replay/close, Twelve Letters sticker unfold, and Cake blowout stickers', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    // Gift Room
    await user.click(screen.getByRole('button', { name: /A Blooming Note/i }));
    expect(screen.getByRole('region', { name: 'Unwrapped A Blooming Note' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Replay Gift' }));
    await user.click(screen.getByRole('button', { name: 'Close Gift' }));
    expect(
      screen.queryByRole('region', { name: 'Unwrapped A Blooming Note' }),
    ).not.toBeInTheDocument();

    // Twelve Letters sticker inside dialog
    await user.click(screen.getByRole('button', { name: /Open when you miss me/i }));
    expect(
      screen.getByRole('button', { name: /Inspect letter sticker:/i }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close little letter' }));

    // Birthday Cake post-blowout stickers
    await user.click(screen.getByRole('button', { name: 'Blow Out the Candles' }));
    expect(
      screen.getByText(/Eighteen candles blown out — and every single one cheering/i),
    ).toBeInTheDocument();
  }, 20000);
});

