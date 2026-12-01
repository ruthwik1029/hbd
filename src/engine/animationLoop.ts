export type AnimationTickHandler = (timing: {
  timestamp: number;
  deltaMs: number;
  elapsedMs: number;
}) => void;

const MAX_DELTA_MS = 100;

/**
 * Manages a requestAnimationFrame lifecycle with delta clamping,
 * document visibility pause/resume, and reduced-motion awareness.
 */
export class AnimationLoop {
  private rafId: number | null = null;
  private running = false;
  private pausedByVisibility = false;
  private reducedMotion = false;
  private startTime: number | null = null;
  private lastTimestamp: number | null = null;
  private readonly onTick: AnimationTickHandler;

  constructor(onTick: AnimationTickHandler, options?: { reducedMotion?: boolean }) {
    this.onTick = onTick;
    this.reducedMotion = options?.reducedMotion ?? false;
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  public start(): void {
    if (this.running) {
      return;
    }
    this.running = true;
    this.pausedByVisibility = false;
    this.startTime = null;
    this.lastTimestamp = null;

    if (this.reducedMotion) {
      this.renderOnce();
      return;
    }

    this.scheduleFrame();
  }

  public stop(): void {
    this.running = false;
    this.pausedByVisibility = false;
    if (this.rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.lastTimestamp = null;
  }

  public renderOnce(): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (this.startTime === null) {
      this.startTime = now;
    }
    this.onTick({
      timestamp: now,
      deltaMs: 0,
      elapsedMs: now - this.startTime,
    });
  }

  public setReducedMotion(reduced: boolean): void {
    if (this.reducedMotion === reduced) {
      return;
    }
    this.reducedMotion = reduced;
    if (!this.running) {
      return;
    }

    if (reduced) {
      if (this.rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.renderOnce();
    } else if (!this.pausedByVisibility) {
      this.lastTimestamp = null;
      this.scheduleFrame();
    }
  }

  public isRunning(): boolean {
    return this.running;
  }

  public dispose(): void {
    this.stop();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  private scheduleFrame(): void {
    if (typeof requestAnimationFrame === 'undefined') {
      return;
    }
    this.rafId = requestAnimationFrame(this.tick);
  }

  private readonly tick = (timestamp: number): void => {
    if (!this.running || this.pausedByVisibility || this.reducedMotion) {
      return;
    }

    if (this.startTime === null) {
      this.startTime = timestamp;
    }
    const rawDelta = this.lastTimestamp === null ? 0 : timestamp - this.lastTimestamp;
    const deltaMs = Math.min(Math.max(rawDelta, 0), MAX_DELTA_MS);
    this.lastTimestamp = timestamp;

    this.onTick({
      timestamp,
      deltaMs,
      elapsedMs: timestamp - this.startTime,
    });

    if (this.running && !this.pausedByVisibility && !this.reducedMotion) {
      this.scheduleFrame();
    }
  };

  private handleVisibilityChange(): void {
    if (typeof document === 'undefined' || !this.running) {
      return;
    }

    if (document.hidden) {
      this.pausedByVisibility = true;
      if (this.rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else {
      this.pausedByVisibility = false;
      this.lastTimestamp = null;
      if (!this.reducedMotion) {
        this.scheduleFrame();
      }
    }
  }
}

