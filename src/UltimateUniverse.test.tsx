import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('HER.exe — The Ultimate Romantic Universe', () => {
  it('supports Your Voice, Her Letter envelope, graceful missing audio, and close', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    await user.click(screen.getByRole('button', { name: 'Open Voice Letter' }));
    expect(screen.getByText('My dearest Kutti,')).toBeInTheDocument();

    const audio = document.querySelector('audio');
    expect(audio).not.toBeNull();
    if (audio) {
      fireEvent.error(audio);
    }
    expect(
      screen.getByText(/No voice recording file has been added yet/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close Letter' }));
    expect(screen.getByRole('button', { name: 'Open Voice Letter' })).toBeInTheDocument();
  });

  it('supports Our Little Movie 9-photo progression and Time Capsule keepsake', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    const movieSection = within(
      screen.getByRole('region', { name: 'Our Little Movie' }),
    );
    expect(movieSection.getByText('Yalini · Eighteen')).toBeInTheDocument();
    await user.click(movieSection.getByRole('button', { name: 'Next' }));
    expect(movieSection.getByText(/Frame 01 of 09 · First Encounter/i)).toBeInTheDocument();
    await user.click(movieSection.getByRole('button', { name: 'Restart' }));
    expect(movieSection.getByText('Yalini · Eighteen')).toBeInTheDocument();

    const capsule = within(
      screen.getByRole('region', { name: 'A Letter From Today' }),
    );
    await user.click(capsule.getByRole('button', { name: 'Open Time Capsule' }));
    expect(capsule.getByText('Written on Your 18th Birthday')).toBeInTheDocument();
    await user.click(capsule.getByRole('button', { name: 'Peek 19th Birthday Note' }));
    expect(capsule.getByText(/Happy 19th Birthday in advance, Yalini/i)).toBeInTheDocument();
    await user.type(
      capsule.getByLabelText(/Add a note from your 18-year-old self/i),
      'Remember this smile.',
    );
    expect(capsule.getByText('Saved locally in this browser')).toBeInTheDocument();
  });

  it('displays hidden flower notes in Bouquet Studio and resets Love Coupons', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    await user.click(screen.getByRole('button', { name: 'Add Classic Red Rose' }));
    expect(
      screen.getByText(/Classic, warm, and deeply cherished/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /One Unlimited Compliment/i }));
    await user.click(screen.getByRole('button', { name: 'Reset Coupons' }));
    expect(screen.queryByRole('button', { name: 'Collect Coupon' })).not.toBeInTheDocument();
  });
});

