import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('HER.exe Personal Experience for Yalini', () => {
  it('renders the personalized opening prelude and enters memory-01 (First Encounter / Photo 01)', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('region', { name: /Opening dedication for Yalini/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/lovingly call Kutti/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pure ASCII' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const enterBtn = screen.getByRole('button', {
      name: /Enter experience for Yalini/i,
    });
    await user.click(enterBtn);

    expect(screen.getByRole('heading', { name: 'HER.exe' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'First Encounter' })).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Portrait 01: First Encounter/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous memory' })).toBeDisabled();
  });

  it('navigates sequentially 01 through 09 via Next, keyboard arrows, and reveals Yalini letter at 09', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole('button', { name: /Enter experience for Yalini/i }),
    );

    const prevButton = screen.getByRole('button', { name: 'Previous memory' });
    const nextButton = screen.getByRole('button', { name: 'Next memory' });
    expect(prevButton).toBeDisabled();

    // 01 -> 02 -> 03 -> 04 -> 05
    await user.click(nextButton);
    expect(screen.getByRole('heading', { name: 'A Closer Look' })).toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('heading', { name: 'Playful Moment' })).toBeInTheDocument();

    await user.click(nextButton);
    expect(screen.getByRole('heading', { name: 'Monochrome Memory' })).toBeInTheDocument();

    await user.click(nextButton);
    expect(screen.getByRole('heading', { name: 'Yalini' })).toBeInTheDocument();

    // Continue 05 -> 06 -> 07 -> 08 -> 09
    await user.click(nextButton);
    expect(screen.getByRole('heading', { name: 'A Candid Moment' })).toBeInTheDocument();

    await user.click(nextButton);
    expect(screen.getByRole('heading', { name: 'After Dark' })).toBeInTheDocument();

    await user.click(nextButton);
    expect(screen.getByRole('heading', { name: 'A Quiet Moment' })).toBeInTheDocument();

    await user.click(nextButton);
    expect(screen.getByRole('heading', { name: 'The Last Smile' })).toBeInTheDocument();
    expect(nextButton).toBeDisabled();

    // Previous moves backward cleanly
    await user.click(prevButton);
    expect(screen.getByRole('heading', { name: 'A Quiet Moment' })).toBeInTheDocument();
    await user.click(nextButton);

    const revealBtn = screen.getByRole('button', { name: 'Final Reveal' });
    await user.click(revealBtn);

    expect(
      screen.getByRole('region', { name: 'Final reveal letter' }),
    ).toBeInTheDocument();

    const revealLetterBtn = screen.getByRole('button', { name: 'Reveal Letter' });
    await user.click(revealLetterBtn);
    expect(screen.getByText(/Dear Yalini,/i)).toBeInTheDocument();

    const returnBtn = screen.getByRole('button', { name: 'Return to Memories' });
    await user.click(returnBtn);
    expect(screen.getByRole('heading', { name: 'The Last Smile' })).toBeInTheDocument();
  });

  it('switches across Photo, Hybrid, ASCII, and Pure ASCII modes and opens calibration', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole('button', { name: /Enter experience for Yalini/i }),
    );

    const pureBtn = screen.getByRole('button', { name: 'Pure ASCII' });
    await user.click(pureBtn);
    expect(pureBtn).toHaveAttribute('aria-pressed', 'true');

    const hybridBtn = screen.getByRole('button', { name: /^Hybrid$/i });
    await user.click(hybridBtn);
    expect(hybridBtn).toHaveAttribute('aria-pressed', 'true');

    const calibrateBtn = screen.getByRole('button', {
      name: /Toggle developer calibration panel/i,
    });
    await user.click(calibrateBtn);

    expect(
      screen.getByRole('complementary', { name: /Developer calibration/i }),
    ).toBeInTheDocument();

    const binaryBtn = screen.getByRole('button', { name: 'Binary' });
    await user.click(binaryBtn);
    expect(binaryBtn).toHaveAttribute('aria-pressed', 'true');

    const smileBtn = screen.getByRole('button', { name: 'Soft Smile' });
    await user.click(smileBtn);
    expect(smileBtn).toHaveAttribute('aria-pressed', 'true');

    const resetBtn = screen.getByRole('button', { name: 'Reset Neutral' });
    await user.click(resetBtn);
    expect(screen.getByRole('button', { name: 'Neutral' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    expect(screen.getByRole('button', { name: 'Disintegrate' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reconstruct' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trigger Aurora Wave' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Perf Test' })).toBeInTheDocument();
  });

  it('toggles reduced motion state and renders A Little Closer audio control', async () => {
    const originalAudioContext = window.AudioContext;
    window.AudioContext = function MockAudioContext() {} as unknown as typeof AudioContext;
    try {
      const user = userEvent.setup();
      render(<App />);

      await user.click(
        screen.getByRole('button', { name: /Enter experience for Yalini/i }),
      );

      const motionBtn = screen.getByRole('button', { name: /Enable reduced motion/i });
      await user.click(motionBtn);

      expect(
        screen.getByRole('button', { name: /Disable reduced motion/i }),
      ).toHaveAttribute('aria-pressed', 'true');

      expect(screen.getByText('A Little Closer')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /Play A Little Closer/i }),
      ).toBeInTheDocument();
    } finally {
      window.AudioContext = originalAudioContext;
    }
  });
});
