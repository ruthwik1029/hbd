import { PARTICLE_PRESETS } from '../config/particleConfig';
import type { PortraitId } from '../types/experience';
import type {
  ParticlePool,
  ParticleSettings,
  ParticleTargetSample,
} from '../types/particle';
import { mapLuminanceToChar, rgbToLuminance } from './asciiEngine';

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function resolveParticleBudget(
  settings: ParticleSettings,
  isMobile: boolean,
  adaptiveScale = 1,
): number {
  if (!settings.enabled) {
    return 0;
  }
  const preset = PARTICLE_PRESETS[settings.preset];
  const base = isMobile ? preset.mobileCount : preset.desktopCount;
  const scaled = Math.round(base * settings.densityScale * adaptiveScale);
  return Math.min(5000, Math.max(120, scaled));
}

export function createParticlePool(capacity = 5000): ParticlePool {
  return {
    capacity,
    count: 0,
    x: new Float32Array(capacity),
    y: new Float32Array(capacity),
    originX: new Float32Array(capacity),
    originY: new Float32Array(capacity),
    targetX: new Float32Array(capacity),
    targetY: new Float32Array(capacity),
    vx: new Float32Array(capacity),
    vy: new Float32Array(capacity),
    size: new Float32Array(capacity),
    alpha: new Float32Array(capacity),
    luma: new Float32Array(capacity),
    seed: new Float32Array(capacity),
    r: new Uint8Array(capacity),
    g: new Uint8Array(capacity),
    b: new Uint8Array(capacity),
    glyphs: new Array<string>(capacity).fill(' '),
  };
}

/**
 * Deterministically samples stratified portrait particle targets from RGBA pixels,
 * biasing toward visible facial luminance so the portrait silhouette stays recognizable.
 */
export function sampleTargetsFromRgba(
  rgba: Uint8ClampedArray,
  srcWidth: number,
  srcHeight: number,
  targetCount: number,
  portraitId: PortraitId,
  ramp: string,
): ParticleTargetSample {
  const rng = createSeededRng(hashString(portraitId));
  const safeCount = Math.max(1, targetCount);

  const aspect = srcWidth / Math.max(1, srcHeight);
  const cols = Math.max(12, Math.round(Math.sqrt(safeCount * aspect)));
  const rows = Math.max(8, Math.round(safeCount / cols));

  const xOut = new Float32Array(safeCount);
  const yOut = new Float32Array(safeCount);
  const lumaOut = new Float32Array(safeCount);
  const sizeOut = new Float32Array(safeCount);
  const alphaOut = new Float32Array(safeCount);
  const seedOut = new Float32Array(safeCount);
  const rOut = new Uint8Array(safeCount);
  const gOut = new Uint8Array(safeCount);
  const bOut = new Uint8Array(safeCount);
  const glyphsOut = new Array<string>(safeCount);

  let written = 0;

  for (let pass = 0; pass < 2 && written < safeCount; pass++) {
    const threshold = pass === 0 ? 0.06 : 0;
    for (let row = 0; row < rows && written < safeCount; row++) {
      for (let col = 0; col < cols && written < safeCount; col++) {
        const nx = Math.min(0.999, Math.max(0, (col + 0.15 + rng() * 0.7) / cols));
        const ny = Math.min(0.999, Math.max(0, (row + 0.15 + rng() * 0.7) / rows));

        const px = Math.min(srcWidth - 1, Math.floor(nx * srcWidth));
        const py = Math.min(srcHeight - 1, Math.floor(ny * srcHeight));
        const idx = (py * srcWidth + px) * 4;

        const r = rgba[idx];
        const g = rgba[idx + 1];
        const b = rgba[idx + 2];
        const luma = rgbToLuminance(r, g, b);

        if (luma < threshold) {
          continue;
        }

        xOut[written] = nx;
        yOut[written] = ny;
        lumaOut[written] = luma;
        sizeOut[written] = 0.75 + luma * 0.65;
        alphaOut[written] = Math.min(1, 0.25 + luma * 0.75);
        seedOut[written] = rng();
        rOut[written] = r;
        gOut[written] = g;
        bOut[written] = b;
        glyphsOut[written] = mapLuminanceToChar(luma, ramp);
        written++;
      }
    }
  }

  return {
    count: written,
    x: xOut,
    y: yOut,
    luma: lumaOut,
    size: sizeOut,
    alpha: alphaOut,
    seed: seedOut,
    r: rOut,
    g: gOut,
    b: bOut,
    glyphs: glyphsOut,
  };
}

/**
 * Deterministically samples Pure ASCII particle targets directly from a normalized
 * luminance field (Float32Array) with zero raster image dependency.
 */
export function sampleTargetsFromLuminanceField(
  field: Float32Array,
  cols: number,
  rows: number,
  targetCount: number,
  portraitId: PortraitId,
  ramp: string,
  rgb?: { readonly r: Uint8Array; readonly g: Uint8Array; readonly b: Uint8Array },
): ParticleTargetSample {
  const rng = createSeededRng(hashString(`${portraitId}:pure`));
  const safeCount = Math.max(1, targetCount);

  const aspect = cols / Math.max(1, rows);
  const gridCols = Math.max(12, Math.round(Math.sqrt(safeCount * aspect)));
  const gridRows = Math.max(8, Math.round(safeCount / gridCols));

  const xOut = new Float32Array(safeCount);
  const yOut = new Float32Array(safeCount);
  const lumaOut = new Float32Array(safeCount);
  const sizeOut = new Float32Array(safeCount);
  const alphaOut = new Float32Array(safeCount);
  const seedOut = new Float32Array(safeCount);
  const rOut = new Uint8Array(safeCount);
  const gOut = new Uint8Array(safeCount);
  const bOut = new Uint8Array(safeCount);
  const glyphsOut = new Array<string>(safeCount);

  let written = 0;

  for (let pass = 0; pass < 2 && written < safeCount; pass++) {
    const threshold = pass === 0 ? 0.05 : 0;
    for (let gr = 0; gr < gridRows && written < safeCount; gr++) {
      for (let gc = 0; gc < gridCols && written < safeCount; gc++) {
        const nx = Math.min(0.999, Math.max(0, (gc + 0.15 + rng() * 0.7) / gridCols));
        const ny = Math.min(0.999, Math.max(0, (gr + 0.15 + rng() * 0.7) / gridRows));

        const sc = Math.min(cols - 1, Math.floor(nx * cols));
        const sr = Math.min(rows - 1, Math.floor(ny * rows));
        const luma = field[sr * cols + sc];

        if (luma < threshold) {
          continue;
        }

        const cellIdx = sr * cols + sc;
        const ivory = Math.round(242 * luma);
        xOut[written] = nx;
        yOut[written] = ny;
        lumaOut[written] = luma;
        sizeOut[written] = 0.75 + luma * 0.65;
        alphaOut[written] = Math.min(1, 0.25 + luma * 0.75);
        seedOut[written] = rng();
        rOut[written] = rgb ? rgb.r[cellIdx] : ivory;
        gOut[written] = rgb ? rgb.g[cellIdx] : ivory;
        bOut[written] = rgb ? rgb.b[cellIdx] : Math.round(234 * luma);
        glyphsOut[written] = mapLuminanceToChar(luma, ramp);
        written++;
      }
    }
  }

  return {
    count: written,
    x: xOut,
    y: yOut,
    luma: lumaOut,
    size: sizeOut,
    alpha: alphaOut,
    seed: seedOut,
    r: rOut,
    g: gOut,
    b: bOut,
    glyphs: glyphsOut,
  };
}

export class ParticleTargetCache {
  private readonly cache = new Map<string, ParticleTargetSample>();
  private readonly maxEntries = 24;

  public get(key: string): ParticleTargetSample | null {
    return this.cache.get(key) ?? null;
  }

  public set(key: string, sample: ParticleTargetSample): void {
    if (this.cache.size >= this.maxEntries) {
      const oldest = this.cache.keys().next().value;
      if (oldest) this.cache.delete(oldest);
    }
    this.cache.set(key, sample);
  }

  public clear(): void {
    this.cache.clear();
  }
}

