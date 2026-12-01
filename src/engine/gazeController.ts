import type { PointerState } from '../types/experience';
import type { FaceAnalysisResult, GazeState, InteractionState } from '../types/facial';

/**
 * Centralized gaze interaction controller managing smooth pointer-driven
 * gaze tracking, neutral restoration, and interaction state transitions.
 */
export class GazeController {
  private x = 0;
  private y = 0;
  private targetX = 0;
  private targetY = 0;
  private state: InteractionState = 'IDLE';
  private enabled = true;
  private reducedMotion = false;
  private transitioning = false;
  private sensitivity = 1;
  private saccadeX = 0;
  private saccadeY = 0;
  private nextSaccadeMs = 1400;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.x = 0;
      this.y = 0;
      this.targetX = 0;
      this.targetY = 0;
      this.state = 'DISABLED';
    }
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (reduced) {
      this.x = 0;
      this.y = 0;
      this.targetX = 0;
      this.targetY = 0;
    }
  }

  public setSensitivity(sensitivity: number): void {
    this.sensitivity = Math.min(2, Math.max(0.25, sensitivity));
  }

  public setTransitioning(transitioning: boolean): void {
    this.transitioning = transitioning;
    if (transitioning) {
      this.targetX = 0;
      this.targetY = 0;
      this.state = 'TRANSITIONING';
    }
  }

  public reset(): void {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.saccadeX = 0;
    this.saccadeY = 0;
    this.nextSaccadeMs = 1400;
    this.state = this.enabled ? 'IDLE' : 'DISABLED';
  }

  public update(
    deltaMs: number,
    pointer: PointerState,
    analysis: FaceAnalysisResult | null,
    isBlinking: boolean,
  ): GazeState {
    const hasEyes = Boolean(analysis?.leftEye && analysis?.rightEye);

    if (!this.enabled || !hasEyes || this.reducedMotion) {
      this.x = 0;
      this.y = 0;
      this.targetX = 0;
      this.targetY = 0;
      this.state = this.enabled && hasEyes ? 'IDLE' : 'DISABLED';
      return this.snapshot();
    }

    if (this.transitioning) {
      this.targetX = 0;
      this.targetY = 0;
      this.interpolate(deltaMs, 0.01);
      this.state = 'TRANSITIONING';
      return this.snapshot();
    }

    if (pointer.active && analysis?.leftEye && analysis?.rightEye) {
      const eyeMidX =
        (analysis.leftEye.bounds.centerX + analysis.rightEye.bounds.centerX) * 0.5;
      const eyeMidY =
        (analysis.leftEye.bounds.centerY + analysis.rightEye.bounds.centerY) * 0.5;

      // Subtle micro-saccades keep fixations alive without drifting
      this.nextSaccadeMs -= Math.min(100, Math.max(0, deltaMs));
      if (this.nextSaccadeMs <= 0) {
        this.saccadeX = (Math.random() - 0.5) * 0.045;
        this.saccadeY = (Math.random() - 0.5) * 0.035;
        this.nextSaccadeMs = 1100 + Math.random() * 1700;
      }

      // Pointer is normalized [-1, 1] across stage; convert to [0, 1] and offset from eye midpoint
      const ptrNormX = (pointer.x + 1) * 0.5;
      const ptrNormY = (pointer.y + 1) * 0.5;

      const rawDx = (ptrNormX - eyeMidX) * 2.1 * this.sensitivity + this.saccadeX;
      const rawDy = (ptrNormY - eyeMidY) * 2.1 * this.sensitivity + this.saccadeY;

      this.targetX = Math.min(1, Math.max(-1, rawDx));
      this.targetY = Math.min(1, Math.max(-1, rawDy));
      this.interpolate(deltaMs, 0.014);
      this.state = isBlinking ? 'BLINKING' : 'TRACKING';
    } else {
      this.targetX = 0;
      this.targetY = 0;
      this.interpolate(deltaMs, 0.0055);
      if (Math.hypot(this.x, this.y) < 0.01) {
        this.x = 0;
        this.y = 0;
        this.state = isBlinking ? 'BLINKING' : 'IDLE';
      } else {
        this.state = isBlinking ? 'BLINKING' : 'RETURNING';
      }
    }

    return this.snapshot();
  }

  public snapshot(): GazeState {
    return {
      x: this.x,
      y: this.y,
      targetX: this.targetX,
      targetY: this.targetY,
      state: this.state,
    };
  }

  private interpolate(deltaMs: number, speed: number): void {
    const dt = Math.min(100, Math.max(0, deltaMs));
    const factor = 1 - Math.exp(-dt * speed);
    this.x += (this.targetX - this.x) * factor;
    this.y += (this.targetY - this.y) * factor;
  }
}

