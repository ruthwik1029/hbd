export interface FlowSample {
  fx: number;
  fy: number;
}

/**
 * Deterministic 2D multi-octave flow field for organic, silk-like glyph motion.
 * Mutates `out` in place for zero per-frame heap allocation.
 */
export function sampleFlowField(
  nx: number,
  ny: number,
  timeSec: number,
  out: FlowSample,
): void {
  const angle1 =
    Math.sin(nx * 4.2 + timeSec * 0.55) * 1.4 +
    Math.cos(ny * 3.6 - timeSec * 0.42) * 1.4;
  const angle2 =
    Math.cos((nx + ny) * 6.8 + timeSec * 0.85) * 0.9 +
    Math.sin((nx - ny) * 5.4 - timeSec * 0.65) * 0.9;

  const angle = angle1 * 0.68 + angle2 * 0.32;
  out.fx = Math.cos(angle);
  out.fy = Math.sin(angle);
}

/**
 * Computes a smooth diagonal/curved aurora light wave traveling across the portrait
 * with a soft asymmetric trailing glow. Returns [0..1].
 */
export function sampleAuroraWave(
  nx: number,
  ny: number,
  timeSec: number,
  speed = 1,
): number {
  const cycle = ((timeSec * 0.16 * speed) % 1 + 1) % 1;
  const wavePos = cycle * 1.9 - 0.45;
  const curveOffset = Math.sin(ny * 3.14159) * 0.12;
  const coord = nx * 0.72 + ny * 0.48 + curveOffset;
  const dist = coord - wavePos;

  // Asymmetric ribbon: crisp leading edge, soft trailing tail
  if (dist > 0.16 || dist < -0.34) {
    return 0;
  }
  const width = dist >= 0 ? 0.14 : 0.32;
  const normalized = Math.abs(dist) / width;
  const bell = Math.cos(normalized * Math.PI * 0.5);
  return bell * bell;
}

