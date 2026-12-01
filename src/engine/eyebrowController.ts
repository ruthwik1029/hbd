import type { EyebrowState, ExpressionOutput, GazeState } from '../types/facial';

const MAX_NORMALIZED_LIFT = 0.0052;
const MIN_NORMALIZED_LIFT = -0.002;

/**
 * Subtle, restrained eyebrow micro-reaction controller.
 * Coordinates gaze-driven micro-lift with ExpressionController's independent
 * left/right lift and arch curvature without fighting over landmarks.
 */
export class EyebrowController {
  private enabled = true;
  private reducedMotion = false;
  private leftLift = 0;
  private rightLift = 0;
  private curve = 0;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.reset();
    }
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (reduced) {
      this.reset();
    }
  }

  public reset(): void {
    this.leftLift = 0;
    this.rightLift = 0;
    this.curve = 0;
  }

  public update(
    deltaMs: number,
    gaze: GazeState,
    expression?: ExpressionOutput,
  ): EyebrowState {
    if (!this.enabled || this.reducedMotion || gaze.state === 'DISABLED') {
      this.reset();
      return this.snapshot();
    }

    const upwardIntent = Math.max(0, -gaze.y);
    const gazeBaseLift = upwardIntent * 0.0024;
    const asym = gaze.x * 0.0007;

    const exprLeft = expression?.leftBrowLift ?? 0;
    const exprRight = expression?.rightBrowLift ?? 0;
    const exprCurve = expression?.browCurve ?? 0;

    const targetLeft = Math.min(
      MAX_NORMALIZED_LIFT,
      Math.max(MIN_NORMALIZED_LIFT, gazeBaseLift + asym + exprLeft),
    );
    const targetRight = Math.min(
      MAX_NORMALIZED_LIFT,
      Math.max(MIN_NORMALIZED_LIFT, gazeBaseLift - asym + exprRight),
    );

    const dt = Math.min(100, Math.max(0, deltaMs));
    const factor = 1 - Math.exp(-dt * 0.0075);

    this.leftLift += (targetLeft - this.leftLift) * factor;
    this.rightLift += (targetRight - this.rightLift) * factor;
    this.curve += (exprCurve - this.curve) * factor;

    return this.snapshot();
  }

  public snapshot(): EyebrowState {
    return {
      leftLift: this.leftLift,
      rightLift: this.rightLift,
      curve: this.curve,
    };
  }
}
