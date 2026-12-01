import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('HER.exe — 18th Birthday Edition for Yalini (Kutti)', () => {
  it('renders the Red ASCII Galaxy Heart opening with YALINI / 18TH BIRTHDAY and skip', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('Hey, Kutti...')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'YALINI' })).toBeInTheDocument();
    expect(screen.getByText('18TH BIRTHDAY')).toBeInTheDocument();
    expect(screen.getByText(/HAPPY 18TH BIRTHDAY, YALINI\./i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Enter experience for Yalini/i }),
    ).toHaveTextContent('ENTER YOUR LITTLE UNIVERSE');

    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    expect(
      screen.getByRole('heading', { name: 'Do You Know How Special You Are?' }),
    ).toBeInTheDocument();
  });

  it('supports birthday hero photo mode, love notes, 18th cake wish, letter envelope, and finale', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Skip opening' }));

    const viewPhotoBtn = screen.getByRole('button', { name: 'View Original Photo' });
    await user.click(viewPhotoBtn);
    expect(screen.getByRole('button', { name: 'Photo' })).toHaveAttribute('aria-pressed', 'true');

    expect(
      screen.getByRole('heading', { name: 'Little Things I Want You to Remember' }),
    ).toBeInTheDocument();
    const firstNote = screen.getByRole('button', { name: /A tiny truth/i });
    await user.click(firstNote);
    expect(firstNote).toHaveAttribute('aria-expanded', 'true');

    expect(
      screen.getByRole('heading', { name: 'Two Places. One Very Special Connection.' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Blow Out the Candles' }));
    expect(
      screen.getByText(/Happy 18th Birthday, Yalini\. May this new chapter bring you/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open My Letter' }));
    expect(screen.getByText('Dear Yalini,')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Read Full Letter' }));
    expect(screen.getByText('Forever yours')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fold Letter' }));
    expect(screen.getByRole('button', { name: 'Open My Letter' })).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Happy 18th Birthday, Kutti.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Eighteen looks beautiful on you, Kutti.')).toBeInTheDocument();
  });
});
