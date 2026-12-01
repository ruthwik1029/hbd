export interface ColorGradingSettings {
  readonly brightness: number;
  readonly contrast: number;
  readonly saturation: number;
  readonly highlightIntensity: number;
  readonly shadowLift: number;
  readonly vibrance: number;
  readonly glyphLuminance: number;
  readonly glowIntensity: number;
}

export const DEFAULT_COLOR_GRADING: ColorGradingSettings = {
  brightness: 0.12,
  contrast: 1.08,
  saturation: 1.24,
  highlightIntensity: 1.12,
  shadowLift: 0.12,
  vibrance: 0.34,
  glyphLuminance: 1.22,
  glowIntensity: 0.36,
};

export interface AuroraSettings {
  readonly enabled: boolean;
  readonly flowStrength: number;
  readonly waveSpeed: number;
  readonly waveIntensity: number;
  readonly cursorInfluence: number;
}

export const DEFAULT_AURORA_SETTINGS: AuroraSettings = {
  enabled: true,
  flowStrength: 1.0,
  waveSpeed: 1.0,
  waveIntensity: 0.85,
  cursorInfluence: 1.0,
};

export type AdaptiveQualityLevel = 'ultra' | 'high' | 'balanced';

export interface FramePerformanceTelemetry {
  readonly currentFps: number;
  readonly averageFps: number;
  readonly frameTimeMs: number;
  readonly consistencyPct: number;
  readonly droppedFrames: number;
  readonly estimatedRefreshHz: number;
  readonly qualityLevel?: AdaptiveQualityLevel;
}

