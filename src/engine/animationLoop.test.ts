import { describe, expect, it, vi } from 'vitest';
import { AnimationLoop } from './animationLoop';

describe('AnimationLoop', () => {
  it('renders a single frame immediately when reducedMotion is enabled', () => {
    const onTick = vi.fn();
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');

    const loop = new AnimationLoop(onTick, { reducedMotion: true });
    loop.start();

    expect(onTick).toHaveBeenCalledTimes(1);
    expect(rafSpy).not.toHaveBeenCalled();

    loop.dispose();
    rafSpy.mockRestore();
  });

  it('schedules frames when reducedMotion is false and stops cleanly', () => {
    const onTick = vi.fn();
    const rafSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation(() => 42);
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const loop = new AnimationLoop(onTick, { reducedMotion: false });
    loop.start();

    expect(loop.isRunning()).toBe(true);
    expect(rafSpy).toHaveBeenCalledTimes(1);

    loop.stop();
    expect(loop.isRunning()).toBe(false);
    expect(cancelSpy).toHaveBeenCalledWith(42);

    loop.dispose();
    rafSpy.mockRestore();
    cancelSpy.mockRestore();
  });
});

