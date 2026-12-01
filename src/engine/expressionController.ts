import type { PointerState } from '../types/experience';
import type {
  ExpressionId,
  ExpressionOutput,
  ExpressionSettings,
} from '../types/facial';

interface ExpressionPreset {
  readonly leftBrowLift: number;
  readonly rightBrowLift: number;
  readonly browCurve: number;
  readonly apertureFactor: number;
  readonly gazeOffsetX: number;
  readonly gazeOffsetY: number;
}

export const EXPRESSION_PRESETS: Record<ExpressionId, ExpressionPreset> = {
  NEUTRAL: {
    leftBrowLift: 0,
    rightBrowLift: 0,
    browCurve: 0,
    apertureFactor: 1,
    gazeOffsetX: 0,
    gazeOffsetY: 0,
  },
  SOFT_SMILE: {
    leftBrowLift: 0.001,
    rightBrowLift: 0.001,
    browCurve: 0.0006,
    apertureFactor: 0.88,
    gazeOffsetX: 0,
    gazeOffsetY: 0.03,
  },
  CURIOUS: {
    leftBrowLift: 0.0032,
    rightBrowLift: 0.0022,
    browCurve: 0.0012,
    apertureFactor: 1.04,
    gazeOffsetX: 0.06,
    gazeOffsetY: -0.05,
  },
  PLAYFUL: {
    leftBrowLift: 0.0036,
    rightBrowLift: 0.0011,
    browCurve: 0.0014,
    apertureFactor: 0.94,
    gazeOffsetX: -0.07,
    gazeOffsetY: -0.03,
  },
  GENTLE_SURPRISE: {
    leftBrowLift: 0.0044,
    rightBrowLift: 0.0044,
    browCurve: 0.0016,
    apertureFactor: 1.06,
    gazeOffsetX: 0,
    gazeOffsetY: -0.04,
  },
  RELAXED: {
    leftBrowLift: -0.0008,
    rightBrowLift: -0.0008,
    browCurve: -0.0004,
    apertureFactor: 0.93,
    gazeOffsetX: 0,
    gazeOffsetY: 0.04,
  },
  RETURNING_TO_NEUTRAL: {
    leftBrowLift: 0,
    rightBrowLift: 0,
    browCurve: 0,
    apertureFactor: 1,
    gazeOffsetX: 0,
    gazeOffsetY: 0,
  },
};

const AUTO_SWITCH_COOLDOWN_MS = 3200;
const HOVER_RELAX_MS = 2600;

/**
 * Centralized facial expression controller with smooth exponential interpolation,
 * interaction-driven state transitions with cooldowns, and strict anatomical bounds.
 */
export class ExpressionController {
  private currentState: ExpressionId = 'NEUTRAL';
  private targetState: ExpressionId = 'NEUTRAL';
  private leftBrowLift = 0;
  private rightBrowLift = 0;
  private browCurve = 0;
  private apertureFactor = 1;
  private gazeOffsetX = 0;
  private gazeOffsetY = 0;

  private reducedMotion = false;
  private cooldownRemainingMs = 0;
  private hoverDwellMs = 0;
  private wasPointerActive = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (reduced) {
      this.reset();
    }
  }

  public reset(): void {
    this.currentState = 'NEUTRAL';
    this.targetState = 'NEUTRAL';
    this.leftBrowLift = 0;
    this.rightBrowLift = 0;
    this.browCurve = 0;
    this.apertureFactor = 1;
    this.gazeOffsetX = 0;
    this.gazeOffsetY = 0;
    this.cooldownRemainingMs = 0;
    this.hoverDwellMs = 0;
    this.wasPointerActive = false;
  }

  public update(
    deltaMs: number,
    pointer: PointerState,
    settings: ExpressionSettings,
    hasFace: boolean,
  ): ExpressionOutput {
    if (!hasFace || this.reducedMotion) {
      this.reset();
      return this.snapshot();
    }

    const dt = Math.min(100, Math.max(0, deltaMs));
    this.cooldownRemainingMs = Math.max(0, this.cooldownRemainingMs - dt);

    if (settings.autoExpressions) {
      this.updateAutoExpression(dt, pointer);
    } else {
      this.targetState = settings.activeExpression;
    }

    const preset = EXPRESSION_PRESETS[this.targetState];
    const intensity = Math.min(1.5, Math.max(0.1, settings.intensity));
    const browSens = Math.min(1.6, Math.max(0.2, settings.eyebrowSensitivity));
    const apertureScale = Math.min(1.15, Math.max(0.8, settings.eyeApertureScale));

    const targetLeftBrow = Math.min(
      0.0052,
      Math.max(-0.002, preset.leftBrowLift * intensity * browSens),
    );
    const targetRightBrow = Math.min(
      0.0052,
      Math.max(-0.002, preset.rightBrowLift * intensity * browSens),
    );
    const targetCurve = Math.min(
      0.002,
      Math.max(-0.0015, preset.browCurve * intensity * browSens),
    );
    const targetAperture = Math.min(
      1.08,
      Math.max(
        0.82,
        (1 + (preset.apertureFactor - 1) * intensity) * apertureScale,
      ),
    );
    const targetGazeX = preset.gazeOffsetX * intensity;
    const targetGazeY = preset.gazeOffsetY * intensity;

    const speed = 0.0045 * Math.min(2.2, Math.max(0.3, settings.transitionSpeed));
    const factor = 1 - Math.exp(-dt * speed);

    this.leftBrowLift += (targetLeftBrow - this.leftBrowLift) * factor;
    this.rightBrowLift += (targetRightBrow - this.rightBrowLift) * factor;
    this.browCurve += (targetCurve - this.browCurve) * factor;
    this.apertureFactor += (targetAperture - this.apertureFactor) * factor;
    this.gazeOffsetX += (targetGazeX - this.gazeOffsetX) * factor;
    this.gazeOffsetY += (targetGazeY - this.gazeOffsetY) * factor;

    if (
      this.targetState === 'RETURNING_TO_NEUTRAL' &&
      Math.abs(this.leftBrowLift) < 0.0001 &&
      Math.abs(this.rightBrowLift) < 0.0001 &&
      Math.abs(this.apertureFactor - 1) < 0.005
    ) {
      this.targetState = 'NEUTRAL';
      this.currentState = 'NEUTRAL';
    } else {
      this.currentState = this.targetState;
    }

    return this.snapshot();
  }

  public snapshot(): ExpressionOutput {
    return {
      state: this.currentState,
      leftBrowLift: this.leftBrowLift,
      rightBrowLift: this.rightBrowLift,
      browCurve: this.browCurve,
      apertureFactor: this.apertureFactor,
      gazeOffsetX: this.gazeOffsetX,
      gazeOffsetY: this.gazeOffsetY,
    };
  }

  private updateAutoExpression(dt: number, pointer: PointerState): void {
    if (pointer.active && !this.wasPointerActive) {
      this.wasPointerActive = true;
      this.hoverDwellMs = 0;
      if (this.cooldownRemainingMs <= 0) {
        this.targetState = 'CURIOUS';
        this.cooldownRemainingMs = AUTO_SWITCH_COOLDOWN_MS;
      }
    } else if (pointer.active) {
      const moved = Math.hypot(
        pointer.x - this.lastPointerX,
        pointer.y - this.lastPointerY,
      );
      if (moved > 0.04) {
        this.hoverDwellMs = 0;
      } else {
        this.hoverDwellMs += dt;
        if (this.hoverDwellMs >= HOVER_RELAX_MS && this.cooldownRemainingMs <= 0) {
          this.targetState = pointer.y < -0.25 ? 'CURIOUS' : 'SOFT_SMILE';
          this.cooldownRemainingMs = AUTO_SWITCH_COOLDOWN_MS;
        }
      }
    } else if (!pointer.active && this.wasPointerActive) {
      this.wasPointerActive = false;
      this.hoverDwellMs = 0;
      this.targetState = 'RETURNING_TO_NEUTRAL';
    }

    this.lastPointerX = pointer.x;
    this.lastPointerY = pointer.y;
  }
}

