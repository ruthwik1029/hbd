import type { PointerState } from '../types/experience';
import type { AuroraSettings } from '../types/aurora';
import type { BlinkState, FaceAnalysisResult } from '../types/facial';
import { sampleAuroraWave, sampleFlowField, type FlowSample } from './flowField';
import type { PureAsciiGrid } from './pureAsciiEngine';

export interface AuroraGlyphPool {
  readonly capacity: number;
  count: number;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly tx: Float32Array;
  readonly ty: Float32Array;
  readonly vx: Float32Array;
  readonly vy: Float32Array;
  readonly luma: Float32Array;
  readonly glow: Float32Array;
  readonly phase: Float32Array;
  readonly isEye: Uint8Array;
  readonly r: Uint8Array;
  readonly g: Uint8Array;
  readonly b: Uint8Array;
  readonly glyphs: string[];
}

export function createAuroraGlyphPool(capacity = 2400): AuroraGlyphPool {
  return {
    capacity,
    count: 0,
    x: new Float32Array(capacity),
    y: new Float32Array(capacity),
    tx: new Float32Array(capacity),
    ty: new Float32Array(capacity),
    vx: new Float32Array(capacity),
    vy: new Float32Array(capacity),
    luma: new Float32Array(capacity),
    glow: new Float32Array(capacity),
    phase: new Float32Array(capacity),
    isEye: new Uint8Array(capacity),
    r: new Uint8Array(capacity),
    g: new Uint8Array(capacity),
    b: new Uint8Array(capacity),
    glyphs: new Array<string>(capacity).fill(' '),
  };
}

function isInsideEyeBounds(
  nx: number,
  ny: number,
  analysis: FaceAnalysisResult | null,
): boolean {
  if (!analysis) return false;
  const eyes = [analysis.leftEye, analysis.rightEye];
  for (const eye of eyes) {
    if (!eye) continue;
    if (
      nx >= eye.bounds.minX - 0.015 &&
      nx <= eye.bounds.maxX + 0.015 &&
      ny >= eye.bounds.minY - 0.015 &&
      ny <= eye.bounds.maxY + 0.015
    ) {
      return true;
    }
  }
  return false;
}

export function populateAuroraPoolFromGrid(
  pool: AuroraGlyphPool,
  grid: Pick<PureAsciiGrid, 'cols' | 'rows' | 'chars' | 'luma' | 'r' | 'g' | 'b'>,
  targetCount: number,
  analysis: FaceAnalysisResult | null,
): void {
  const safeTarget = Math.min(pool.capacity, Math.max(1, targetCount));
  const totalCells = grid.cols * grid.rows;
  // Golden-ratio quasi-random step prevents vertical/horizontal aliasing stripes
  const step = Math.max(1, Math.floor(totalCells / safeTarget));

  let written = 0;
  for (let sampleIdx = 0; sampleIdx < safeTarget * 2 && written < safeTarget; sampleIdx++) {
    const base = (sampleIdx * step) % totalCells;
    const jitter = (sampleIdx * 73 + 19) % Math.max(1, step);
    const idx = (base + jitter) % totalCells;
    const ch = grid.chars[idx];
    const luma = grid.luma[idx] / 255;
    if (!ch || ch === ' ' || luma < 0.05) {
      continue;
    }

    const row = Math.floor(idx / grid.cols);
    const col = idx % grid.cols;
    const nx = (col + 0.5) / grid.cols;
    const ny = (row + 0.5) / grid.rows;

    pool.x[written] = nx;
    pool.y[written] = ny;
    pool.tx[written] = nx;
    pool.ty[written] = ny;
    pool.vx[written] = 0;
    pool.vy[written] = 0;
    pool.luma[written] = luma;
    pool.glow[written] = 0;
    pool.phase[written] = ((col * 17 + row * 31) % 100) / 100;
    pool.isEye[written] = isInsideEyeBounds(nx, ny, analysis) ? 1 : 0;
    pool.r[written] = grid.r[idx];
    pool.g[written] = grid.g[idx];
    pool.b[written] = grid.b[idx];
    pool.glyphs[written] = ch;
    written++;
  }

  pool.count = written;
}

const FLOW_SCRATCH: FlowSample = { fx: 0, fy: 0 };

/**
 * Advances AURORA FLOW glyph displacement and illumination using delta-time-independent
 * spring-damper physics so 60Hz, 90Hz, and 120Hz displays behave identically.
 */
export function stepAuroraGlyphs(
  pool: AuroraGlyphPool,
  deltaMs: number,
  elapsedMs: number,
  pointer: PointerState,
  pointerVelX: number,
  pointerVelY: number,
  blink: BlinkState,
  settings: AuroraSettings,
  burstAgeSec: number | null,
  reducedMotion: boolean,
): void {
  if (!settings.enabled || pool.count === 0) {
    return;
  }

  const dtSec = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
  const timeSec = elapsedMs * 0.001;
  const ptrX = (pointer.x + 1) * 0.5;
  const ptrY = (pointer.y + 1) * 0.5;
  const cursorRadius = 0.19;
  const cursorRadiusSq = cursorRadius * cursorRadius;

  // Delta-time-independent exponential spring & damping
  const dt60 = dtSec * 60;
  const damping = Math.exp(-9.5 * dtSec);
  const spring = 28 * dtSec;

  for (let i = 0; i < pool.count; i++) {
    const tx = pool.tx[i];
    const ty = pool.ty[i];
    const wave = sampleAuroraWave(tx, ty, timeSec, settings.waveSpeed) * settings.waveIntensity;

    if (reducedMotion) {
      pool.x[i] = tx;
      pool.y[i] = ty;
      pool.vx[i] = 0;
      pool.vy[i] = 0;
      pool.glow[i] = wave * 0.55;
      continue;
    }

    let x = pool.x[i];
    let y = pool.y[i];
    let vx = pool.vx[i];
    let vy = pool.vy[i];

    // 1. Keep detected eye contours stable; add gentle blink ripple & illumination
    const isEye = pool.isEye[i] === 1;
    let targetX = tx;
    let targetY = ty;
    let eyeGlow = isEye ? 0.14 : 0;

    if (!isEye) {
      sampleFlowField(tx, ty, timeSec, FLOW_SCRATCH);
      const restAmp = 0.0022 * settings.flowStrength;
      const waveAmp = wave * 0.0055 * settings.flowStrength;
      targetX += FLOW_SCRATCH.fx * (restAmp + waveAmp);
      targetY += FLOW_SCRATCH.fy * (restAmp + waveAmp);

      // Triggered wave displacement & curved reconstruction
      if (burstAgeSec !== null && burstAgeSec >= 0 && burstAgeSec < 2.2) {
        const waveFront = burstAgeSec * 0.72 - 0.15;
        const distFromFront = Math.abs(tx * 0.7 + ty * 0.45 - waveFront);
        if (distFromFront < 0.18) {
          const strength = (1 - distFromFront / 0.18) * 0.022 * settings.flowStrength * dt60;
          vx += FLOW_SCRATCH.fx * strength;
          vy += (FLOW_SCRATCH.fy - 0.35) * strength;
        }
      }
    } else if (blink.isBlinking) {
      const ripple = (1 - blink.openness) * 0.003;
      targetY += ripple;
      eyeGlow += (1 - blink.openness) * 0.25;
    }

    // 2. Spring recovery toward dynamic rest target
    vx += (targetX - x) * spring;
    vy += (targetY - y) * spring;

    // 3. Cursor fluid interaction (attraction + circular ripple + directional wake)
    let cursorGlow = 0;
    if (pointer.active && settings.cursorInfluence > 0.05) {
      const dx = x - ptrX;
      const dy = y - ptrY;
      const distSq = dx * dx + dy * dy;
      if (distSq < cursorRadiusSq && distSq > 0.000004) {
        const dist = Math.sqrt(distSq);
        const falloff = 1 - dist / cursorRadius;
        const inf = falloff * falloff * settings.cursorInfluence;
        cursorGlow = falloff * 0.55;

        if (!isEye) {
          // Gentle circular ripple + velocity wake (scaled by dt60 for refresh-rate independence)
          const ripplePhase = Math.sin(dist * 48 - timeSec * 6) * 0.0018 * inf;
          vx += ((dx / dist) * (0.0024 * inf + ripplePhase) + pointerVelX * 0.06 * inf) * dt60;
          vy += ((dy / dist) * (0.0024 * inf + ripplePhase) + pointerVelY * 0.06 * inf) * dt60;
        }
      }
    }

    vx *= damping;
    vy *= damping;

    x += vx * dt60;
    y += vy * dt60;

    pool.x[i] = x;
    pool.y[i] = y;
    pool.vx[i] = vx;
    pool.vy[i] = vy;
    pool.glow[i] = Math.min(1, wave * 0.75 + cursorGlow + eyeGlow);
  }
}

