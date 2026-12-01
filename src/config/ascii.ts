import type { AsciiPaletteId, AsciiQualityPreset, RenderMode } from '../types/experience';

export interface AsciiPaletteConfig {
  readonly id: AsciiPaletteId;
  readonly label: string;
  readonly description: string;
  /** Calibrated by visual ink weight from void (' ') to peak highlight */
  readonly ramp: string;
}

/**
 * Carefully calibrated monochrome character ramps ordered by perceived luminance
 * on a #050505 void background. Avoids heavy blocky repetition in skin midtones.
 */
export const ASCII_PALETTES: Record<AsciiPaletteId, AsciiPaletteConfig> = {
  minimal: {
    id: 'minimal',
    label: 'Minimal',
    description: '11-step clean editorial ramp',
    ramp: ' .·:-=+*ox#',
  },
  detailed: {
    id: 'detailed',
    label: 'Detailed',
    description: '26-step balanced portrait ramp',
    ramp: " .'`·,:;-~=+!i|rvcxnu*oahkbd#M",
  },
  dense: {
    id: 'dense',
    label: 'Dense',
    description: '48-step fine-weight typographic ramp',
    ramp: " .'`^·,:;~-_+<>i!lI?/\\|()1{}[]rcvunxzjftLCJUYXZO0Qoahkbdpwm*WMB#@",
  },
};

export interface AsciiQualityConfig {
  readonly id: AsciiQualityPreset;
  readonly label: string;
  readonly desktopCols: number;
  readonly mobileCols: number;
  readonly minCellPx: number;
}

export const ASCII_QUALITY_PRESETS: Record<AsciiQualityPreset, AsciiQualityConfig> = {
  balanced: {
    id: 'balanced',
    label: 'Balanced',
    desktopCols: 108,
    mobileCols: 60,
    minCellPx: 5.5,
  },
  high: {
    id: 'high',
    label: 'High',
    desktopCols: 160,
    mobileCols: 88,
    minCellPx: 4,
  },
  ultra: {
    id: 'ultra',
    label: 'Ultra',
    desktopCols: 232,
    mobileCols: 118,
    minCellPx: 3,
  },
};

export const RENDER_MODES: readonly { id: RenderMode; label: string }[] = [
  { id: 'photo', label: 'Photo' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'ascii', label: 'ASCII' },
  { id: 'pure-ascii', label: 'Pure ASCII' },
];

export const MONOSPACE_CHAR_ASPECT = 0.56;
