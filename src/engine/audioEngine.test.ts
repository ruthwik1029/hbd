import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioEngine } from './audioEngine';
import { SCORE_BARS, SOUNDTRACK_TITLE } from './soundtrackScore';

function createMockAudioContext() {
  return {
    state: 'suspended' as AudioContextState,
    currentTime: 0,
    destination: {},
    resume: vi.fn(async function (this: { state: AudioContextState }) {
      this.state = 'running';
    }),
    suspend: vi.fn(async function (this: { state: AudioContextState }) {
      this.state = 'suspended';
    }),
    close: vi.fn(async () => {}),
    createDelay: vi.fn(() => ({
      delayTime: { value: 0 },
      connect: vi.fn(),
    })),
    createBiquadFilter: vi.fn(() => ({
      type: 'lowpass',
      frequency: {
        value: 0,
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      Q: { value: 0 },
      connect: vi.fn(),
    })),
    createGain: vi.fn(() => ({
      gain: {
        value: 0,
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
        cancelScheduledValues: vi.fn(),
        setTargetAtTime: vi.fn(),
      },
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    createOscillator: vi.fn(() => ({
      type: 'sine',
      frequency: { value: 0, setValueAtTime: vi.fn() },
      detune: { setValueAtTime: vi.fn() },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      disconnect: vi.fn(),
    })),
  };
}

describe('AudioEngine & Soundtrack ("A Little Closer")', () => {
  const originalAudioContext = window.AudioContext;

  afterEach(() => {
    window.AudioContext = originalAudioContext;
    vi.useRealTimers();
  });

  it('provides a 16-bar multi-voice score titled A Little Closer', () => {
    expect(SOUNDTRACK_TITLE).toBe('A Little Closer');
    expect(SCORE_BARS).toHaveLength(16);
    for (const bar of SCORE_BARS) {
      expect(bar.padNotes.length).toBeGreaterThanOrEqual(3);
      expect(bar.arpeggio).toHaveLength(8);
      expect(bar.melody).toHaveLength(8);
    }
  });

  it('requires user activation, supports pause/resume, mute, volume, and scene changes', async () => {
    vi.useFakeTimers();
    const mockCtx = createMockAudioContext();
    window.AudioContext = vi.fn(() => mockCtx) as unknown as typeof AudioContext;

    const engine = new AudioEngine();
    expect(engine.getStatus()).toBe('locked');
    expect(engine.getTitle()).toBe('A Little Closer');
    expect(window.AudioContext).not.toHaveBeenCalled();

    const status = await engine.activate();
    expect(status).toBe('active');
    expect(mockCtx.resume).toHaveBeenCalledTimes(1);

    await engine.pause();
    expect(engine.getStatus()).toBe('paused');

    await engine.resume();
    expect(engine.getStatus()).toBe('active');

    engine.mute();
    expect(engine.getStatus()).toBe('muted');

    await engine.unmute();
    expect(engine.getStatus()).toBe('active');

    engine.setVolume(0.5);
    expect(engine.getVolume()).toBe(0.5);
    engine.setVolume(2);
    expect(engine.getVolume()).toBe(1);

    engine.setScene('finale');
    expect(engine.getScene()).toBe('finale');

    engine.dispose();
    expect(mockCtx.close).toHaveBeenCalledTimes(1);
  });

  it('reports unsupported when AudioContext is unavailable', async () => {
    // @ts-expect-error testing missing AudioContext
    delete window.AudioContext;

    const engine = new AudioEngine();
    expect(engine.getStatus()).toBe('unsupported');
    expect(await engine.activate()).toBe('unsupported');
    engine.dispose();
  });
});
