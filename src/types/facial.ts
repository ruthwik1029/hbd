import type { PortraitId } from './experience';

export interface NormalizedPoint2D {
  readonly x: number;
  readonly y: number;
  readonly z?: number;
}

export interface NormalizedBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
  readonly width: number;
  readonly height: number;
  readonly centerX: number;
  readonly centerY: number;
}

export interface EyeGeometry {
  readonly contour: readonly NormalizedPoint2D[];
  readonly irisCenter: NormalizedPoint2D;
  readonly irisRadius: number;
  readonly bounds: NormalizedBounds;
  readonly apertureRatio: number;
  readonly maxDisplacement: { readonly x: number; readonly y: number };
}

export interface EyebrowGeometry {
  readonly points: readonly NormalizedPoint2D[];
  readonly bounds: NormalizedBounds;
}

export interface HeadPoseEstimate {
  readonly yaw: number;
  readonly pitch: number;
  readonly roll: number;
}

export type FaceDetectionStatus =
  | 'pending'
  | 'detected'
  | 'unavailable'
  | 'manual'
  | 'error';

export interface FaceAnalysisResult {
  readonly portraitId: PortraitId;
  readonly status: FaceDetectionStatus;
  readonly source: 'mediapipe' | 'manual-calibration' | 'none';
  readonly confidence: number;
  readonly leftEye: EyeGeometry | null;
  readonly rightEye: EyeGeometry | null;
  readonly leftEyebrow: EyebrowGeometry | null;
  readonly rightEyebrow: EyebrowGeometry | null;
  readonly headPose: HeadPoseEstimate | null;
  readonly eyeClosureScore: { readonly left: number; readonly right: number } | null;
  readonly landmarkCount: number;
  readonly diagnosticNote: string;
}

export type InteractionState =
  | 'IDLE'
  | 'TRACKING'
  | 'RETURNING'
  | 'BLINKING'
  | 'TRANSITIONING'
  | 'DISABLED';

export interface GazeState {
  readonly x: number;
  readonly y: number;
  readonly targetX: number;
  readonly targetY: number;
  readonly state: InteractionState;
}

export interface BlinkState {
  /** 1 = fully open, 0 = closed */
  readonly openness: number;
  readonly isBlinking: boolean;
  readonly nextBlinkInMs: number;
}

export interface EyebrowState {
  readonly leftLift: number;
  readonly rightLift: number;
  readonly curve: number;
}

export type ExpressionId =
  | 'NEUTRAL'
  | 'SOFT_SMILE'
  | 'CURIOUS'
  | 'PLAYFUL'
  | 'GENTLE_SURPRISE'
  | 'RELAXED'
  | 'RETURNING_TO_NEUTRAL';

export interface ExpressionSettings {
  readonly activeExpression: ExpressionId;
  readonly autoExpressions: boolean;
  readonly intensity: number;
  readonly transitionSpeed: number;
  readonly eyebrowSensitivity: number;
  readonly eyeApertureScale: number;
  readonly pureAsciiExpressionBoost: number;
}

export interface ExpressionOutput {
  readonly state: ExpressionId;
  readonly leftBrowLift: number;
  readonly rightBrowLift: number;
  readonly browCurve: number;
  readonly apertureFactor: number;
  readonly gazeOffsetX: number;
  readonly gazeOffsetY: number;
}

export interface FacialCalibrationSettings {
  readonly showLandmarksOverlay: boolean;
  readonly showEyeRegionOverlay: boolean;
  readonly gazeEnabled: boolean;
  readonly blinkEnabled: boolean;
  readonly eyebrowEnabled: boolean;
  readonly sensitivity: number;
  readonly maxDisplacement: number;
}

export interface ManualEyeCalibrationInput {
  readonly leftEyeCenter: NormalizedPoint2D;
  readonly rightEyeCenter: NormalizedPoint2D;
  readonly eyeWidth: number;
  readonly eyeHeight: number;
}

