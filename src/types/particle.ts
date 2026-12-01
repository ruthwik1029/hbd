export type ParticlePresetId = 'subtle' | 'balanced' | 'cinematic' | 'ultra';

export type ParticleForceMode = 'repel' | 'attract';

export type ParticlePhase =
  | 'IDLE'
  | 'DISINTEGRATING'
  | 'SCATTERED'
  | 'RECONSTRUCTING'
  | 'TRANSFORMING';

export interface ParticleSettings {
  readonly enabled: boolean;
  readonly preset: ParticlePresetId;
  readonly densityScale: number;
  readonly sizeScale: number;
  readonly intensity: number;
  readonly disintegrationStrength: number;
  readonly reconstructionSpeed: number;
  readonly cursorRadius: number;
  readonly forceMode: ParticleForceMode;
}

export interface ParticlePool {
  readonly capacity: number;
  count: number;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly originX: Float32Array;
  readonly originY: Float32Array;
  readonly targetX: Float32Array;
  readonly targetY: Float32Array;
  readonly vx: Float32Array;
  readonly vy: Float32Array;
  readonly size: Float32Array;
  readonly alpha: Float32Array;
  readonly luma: Float32Array;
  readonly seed: Float32Array;
  readonly r: Uint8Array;
  readonly g: Uint8Array;
  readonly b: Uint8Array;
  readonly glyphs: string[];
}

export interface ParticleTargetSample {
  readonly count: number;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly luma: Float32Array;
  readonly size: Float32Array;
  readonly alpha: Float32Array;
  readonly seed: Float32Array;
  readonly r: Uint8Array;
  readonly g: Uint8Array;
  readonly b: Uint8Array;
  readonly glyphs: readonly string[];
}

export interface ParticleTelemetry {
  readonly phase: ParticlePhase;
  readonly activeCount: number;
  readonly particleMix: number;
}

