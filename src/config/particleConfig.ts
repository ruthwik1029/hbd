import type { ParticlePresetId, ParticleSettings } from '../types/particle';

export interface ParticlePresetConfig {
  readonly id: ParticlePresetId;
  readonly label: string;
  readonly desktopCount: number;
  readonly mobileCount: number;
  readonly baseSize: number;
  readonly damping: number;
  readonly spring: number;
  readonly ambientAmplitude: number;
}

export const PARTICLE_PRESETS: Record<ParticlePresetId, ParticlePresetConfig> = {
  subtle: {
    id: 'subtle',
    label: 'Subtle',
    desktopCount: 900,
    mobileCount: 420,
    baseSize: 1.8,
    damping: 0.88,
    spring: 0.065,
    ambientAmplitude: 0.0006,
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced',
    desktopCount: 1800,
    mobileCount: 780,
    baseSize: 2.0,
    damping: 0.86,
    spring: 0.075,
    ambientAmplitude: 0.001,
  },
  cinematic: {
    id: 'cinematic',
    label: 'Cinematic',
    desktopCount: 3000,
    mobileCount: 1150,
    baseSize: 2.2,
    damping: 0.85,
    spring: 0.082,
    ambientAmplitude: 0.0014,
  },
  ultra: {
    id: 'ultra',
    label: 'Ultra',
    desktopCount: 4600,
    mobileCount: 1550,
    baseSize: 2.1,
    damping: 0.84,
    spring: 0.088,
    ambientAmplitude: 0.0016,
  },
};

export const DEFAULT_PARTICLE_SETTINGS: ParticleSettings = {
  enabled: true,
  preset: 'balanced',
  densityScale: 1,
  sizeScale: 1,
  intensity: 1,
  disintegrationStrength: 1,
  reconstructionSpeed: 1,
  cursorRadius: 0.2,
  forceMode: 'repel',
};

