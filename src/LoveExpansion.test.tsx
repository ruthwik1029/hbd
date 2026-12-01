import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import { BLOOMING_GARDEN, GIFT_ROOM_CONTENT, SKY_REASONS_CONTENT } from './config/loveExpansion';
import { MEMORY_SEQUENCE } from './config/memories';

describe('HER.exe — Love Is Everywhere Expansion', () => {
  it('supports Blooming Garden flower collection, completion, and reset', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    const garden = within(
      screen.getByRole('region', { name: 'Little Flowers, Little Feelings' }),
    );
    for (const flower of BLOOMING_GARDEN.flowers) {
      await user.click(garden.getByRole('button', { name: new RegExp(flower.name, 'i') }));
    }

    expect(
      screen.getByText(/I wish I could hand you these flowers myself/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset Garden' }));
    expect(screen.getByText(/0\/8/i)).toBeInTheDocument();
  });

  it('supports Twelve Little Letters opening, closing, and Scratch Reveal fallback', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    await user.click(screen.getByRole('button', { name: /Open when you miss me/i }));
    expect(screen.getByRole('dialog', { name: /Open when you miss me/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close little letter' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reveal My Surprise' }));
    expect(screen.getByText(/Surprise, Kutti!/i)).toBeInTheDocument();
  });

  it('supports Our Little Universe 9-star constellation and Bouquet Builder', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    for (const mem of MEMORY_SEQUENCE) {
      await user.click(
        screen.getByRole('button', { name: new RegExp(`Memory star.*${mem.title}`, 'i') }),
      );
    }
    expect(
      screen.getByText(/Nine little windows into a collection of memories/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Classic Red Rose' }));
    await user.click(screen.getByRole('tab', { name: '2. Arrangement' }));
    await user.click(screen.getByRole('button', { name: /Romantic Rose/i }));
    await user.click(screen.getByRole('tab', { name: '3. Wrapping' }));
    await user.click(screen.getByRole('button', { name: /Burgundy/i }));
    await user.click(screen.getByRole('tab', { name: '4. Ribbon' }));
    await user.click(screen.getByRole('button', { name: /Champagne Gold/i }));
    await user.click(screen.getByRole('button', { name: 'Finish Bouquet' }));
    expect(
      screen.getByText(/A bouquet, made with your own little touch\./i),
    ).toBeInTheDocument();
  }, 20000);

  it('supports Sky of Reasons, Gift Room, and Love Coupons', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    // Sky of Reasons (all 18)
    for (let i = 0; i < SKY_REASONS_CONTENT.reasons.length; i++) {
      await user.click(screen.getByRole('button', { name: new RegExp(`Reason star ${i + 1}:`, 'i') }));
    }
    expect(screen.getByText(/I appreciate you because you're you/i)).toBeInTheDocument();

    // Gift Room (all 6)
    for (const gift of GIFT_ROOM_CONTENT.gifts) {
      await user.click(screen.getByRole('button', { name: new RegExp(gift.title, 'i') }));
    }
    expect(
      screen.getByText(/Turns out the best gift isn't inside any of these boxes/i),
    ).toBeInTheDocument();

    // Love Coupons
    await user.click(screen.getByRole('button', { name: /One Unlimited Compliment/i }));
    await user.click(screen.getByRole('button', { name: 'Collect Coupon' }));
    expect(screen.getByRole('button', { name: 'Collected ♥' })).toBeInTheDocument();
  }, 30000);

  it('supports Wish Orb, Virtual Hug, and Hidden Discoveries', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    // Wish Orb
    await user.click(screen.getByRole('button', { name: 'Tap glowing wish orb' }));
    await user.type(screen.getByLabelText(/If you could wish for one beautiful thing/i), 'Peace and joy');
    await user.click(screen.getByRole('button', { name: 'Hold This Wish' }));
    expect(
      screen.getByText(/I hope life brings you closer to every beautiful thing you wished for/i),
    ).toBeInTheDocument();

    // Virtual Hug
    await user.click(screen.getByRole('button', { name: 'Tap for a Virtual Hug' }));
    expect(screen.getByText(/Consider this the biggest virtual hug/i)).toBeInTheDocument();

    // Hidden Discoveries (10/10)
    await user.click(screen.getByRole('button', { name: 'Tap floral accent to bloom' }));
    await user.click(screen.getByRole('button', { name: 'Inspect hidden garden bud' }));
    await user.click(screen.getByRole('button', { name: 'Inspect secret pocket note' }));
    await user.click(screen.getByRole('button', { name: 'Inspect hidden memory note' }));
    await user.click(screen.getByRole('button', { name: 'Inspect secret wishing star' }));
    await user.click(screen.getByRole('button', { name: 'Inspect secret shooting star' }));
    await user.click(screen.getByRole('button', { name: 'Inspect hidden ribbon wish' }));
    await user.click(screen.getByRole('button', { name: 'Inspect hidden cake wish' }));
    await user.click(screen.getByRole('button', { name: 'Open My Letter' }));
    await user.click(screen.getByRole('button', { name: 'Tap heart for birthday celebration' }));

    await user.click(screen.getByRole('button', { name: 'Little Surprises navigation' }));
    expect(screen.getByText(/10 of 10 little surprises discovered/i)).toBeInTheDocument();
    expect(
      screen.getByText(/You found all my little surprises/i),
    ).toBeInTheDocument();
  }, 20000);
});

