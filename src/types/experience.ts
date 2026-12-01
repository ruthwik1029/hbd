export type PortraitId =
  | 'photo-01'
  | 'photo-02'
  | 'photo-03'
  | 'photo-04'
  | 'photo-05'
  | 'photo-06'
  | 'photo-07'
  | 'photo-08'
  | 'photo-09';

export type PortraitOrientation = 'landscape' | 'portrait' | 'square';

export interface PortraitDimensions {
  readonly width: number;
  readonly height: number;
}

export interface PortraitProcessingProfile {
  readonly contrast: number;
  readonly brightness: number;
  readonly gamma: number;
}

export interface PortraitAsset {
  readonly id: PortraitId;
  readonly index: number;
  readonly code: string;
  readonly title: string;
  readonly subtitle: string;
  readonly memoryNote: string;
  readonly filename: string;
  readonly path: string;
  readonly dimensions: PortraitDimensions;
  readonly orientation: PortraitOrientation;
  readonly isPrimary: boolean;
  readonly processing: PortraitProcessingProfile;
}

export type ExperiencePhase = 'initializing' | 'standby' | 'active' | 'error';

export type AssetLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

export type AudioStatus =
  | 'locked'
  | 'activating'
  | 'active'
  | 'paused'
  | 'muted'
  | 'unsupported';

export type AsciiPaletteId = 'minimal' | 'detailed' | 'dense';

export type PureAsciiPaletteId =
  | 'mixed'
  | 'alphanumeric'
  | 'numeric'
  | 'binary'
  | 'symbols';

export type AsciiQualityPreset = 'balanced' | 'high' | 'ultra';

export type RenderMode = 'photo' | 'hybrid' | 'ascii' | 'pure-ascii';

export interface PointerState {
  readonly x: number;
  readonly y: number;
  readonly active: boolean;
}

export interface AsciiGrid {
  readonly cols: number;
  readonly rows: number;
  readonly chars: string;
  readonly luma: Uint8Array;
  readonly r: Uint8Array;
  readonly g: Uint8Array;
  readonly b: Uint8Array;
  readonly paletteId: AsciiPaletteId;
}

import type {
  BlinkState,
  FaceAnalysisResult,
  FacialCalibrationSettings,
  GazeState,
} from './facial';

export interface FrameContext {
  readonly timestamp: number;
  readonly deltaMs: number;
  readonly elapsedMs: number;
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
  readonly reducedMotion: boolean;
  readonly portrait: PortraitAsset;
  readonly renderMode: RenderMode;
  readonly asciiMix: number;
  readonly pointer: PointerState;
  readonly faceAnalysis?: FaceAnalysisResult | null;
  readonly gaze?: GazeState;
  readonly blink?: BlinkState;
  readonly facialCalibration?: FacialCalibrationSettings;
  readonly particleMix?: number;
}

export interface CanvasExtensionHook {
  readonly id: string;
  readonly order: number;
  onBeforeRender?(ctx: CanvasRenderingContext2D, frame: FrameContext): void;
  onAfterRender?(ctx: CanvasRenderingContext2D, frame: FrameContext): void;
  dispose?(): void;
}

export interface AsciiConversionHook extends CanvasExtensionHook {
  readonly kind: 'ascii-conversion';
}

export interface LandmarkDetectionHook extends CanvasExtensionHook {
  readonly kind: 'landmark-detection';
}

export interface EyeTrackingHook extends CanvasExtensionHook {
  readonly kind: 'eye-tracking';
}

export interface EyebrowAnimationHook extends CanvasExtensionHook {
  readonly kind: 'eyebrow-animation';
}

export interface ParticlePhysicsHook extends CanvasExtensionHook {
  readonly kind: 'particle-physics';
}

export interface InteractiveExpressionHook extends CanvasExtensionHook {
  readonly kind: 'interactive-expression';
}

export interface RomanticRevealHook extends CanvasExtensionHook {
  readonly kind: 'romantic-reveal';
}

export type FutureExtensionHook =
  | AsciiConversionHook
  | LandmarkDetectionHook
  | EyeTrackingHook
  | EyebrowAnimationHook
  | ParticlePhysicsHook
  | InteractiveExpressionHook
  | RomanticRevealHook;
