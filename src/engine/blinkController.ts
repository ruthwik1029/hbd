import type { BlinkState } from '../types/facial';

const MIN_INTERVAL_MS = 2800;
const MAX_INTERVAL_MS = 6400;
const CLOSE_DURATION_MS = 85;
const OPEN_DURATION_MS = 140;
const DOUBLE_BLINK_GAP_MS = 135;

/**
 * Natural blinking controller with randomized intervals, asymmetric
 * eyelid closure/reopening curves, and occasional double blinks.
 */
export class BlinkController {
  private enabled = true;
  private reducedMotion = false;
  private openness = 1;
  private isBlinking = false;
  private blinkElapsedMs = 0;
  private nextBlinkInMs = 3200;
  private pendingDoubleBlink = false;
  private readonly rng: () => number;

  constructor(rng: () => number = Math.random) {
    this.rng = rng;
    this.nextBlinkInMs = this.pickNextInterval();
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.openness = 1;
      this.isBlinking = false;
      this.pendingDoubleBlink = false;
    }
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (reduced) {
      this.openness = 1;
      this.isBlinking = false;
      this.pendingDoubleBlink = false;
    }
  }

  public reset(): void {
    this.openness = 1;
    this.isBlinking = false;
    this.blinkElapsedMs = 0;
    this.pendingDoubleBlink = false;
    this.nextBlinkInMs = this.pickNextInterval();
  }

  public triggerBlink(): void {
    if (!this.enabled || this.reducedMotion || this.isBlinking) {
      return;
    }
    this.isBlinking = true;
    this.blinkElapsedMs = 0;
  }

  public update(deltaMs: number): BlinkState {
    if (!this.enabled || this.reducedMotion) {
      this.openness = 1;
      this.isBlinking = false;
      return this.snapshot();
    }

    const dt = Math.min(100, Math.max(0, deltaMs));

    if (!this.isBlinking) {
      this.nextBlinkInMs -= dt;
      if (this.nextBlinkInMs <= 0) {
        this.isBlinking = true;
        this.blinkElapsedMs = 0;
        if (!this.pendingDoubleBlink && this.rng() < 0.18) {
          this.pendingDoubleBlink = true;
        }
      }
      return this.snapshot();
    }

    this.blinkElapsedMs += dt;
    const totalDuration = CLOSE_DURATION_MS + OPEN_DURATION_MS;

    if (this.blinkElapsedMs < CLOSE_DURATION_MS) {
      const t = this.blinkElapsedMs / CLOSE_DURATION_MS;
      // Fast natural downward lid closure
      this.openness = 1 - t * t;
    } else if (this.blinkElapsedMs < totalDuration) {
      const t = (this.blinkElapsedMs - CLOSE_DURATION_MS) / OPEN_DURATION_MS;
      // Smooth ease-out reopening
      this.openness = 1 - Math.pow(1 - t, 2.2);
    } else {
      this.openness = 1;
      this.isBlinking = false;
      this.blinkElapsedMs = 0;
      if (this.pendingDoubleBlink) {
        this.pendingDoubleBlink = false;
        this.nextBlinkInMs = DOUBLE_BLINK_GAP_MS;
      } else {
        this.nextBlinkInMs = this.pickNextInterval();
      }
    }

    return this.snapshot();
  }

  public snapshot(): BlinkState {
    return {
      openness: this.openness,
      isBlinking: this.isBlinking,
      nextBlinkInMs: this.nextBlinkInMs,
    };
  }

  private pickNextInterval(): number {
    return MIN_INTERVAL_MS + this.rng() * (MAX_INTERVAL_MS - MIN_INTERVAL_MS);
  }
}

