import type { AsciiQualityPreset, PureAsciiPaletteId } from '../types/experience';

export interface PureAsciiPaletteConfig {
  readonly id: PureAsciiPaletteId;
  readonly label: string;
  readonly description: string;
  /** Empirically ordered by visual ink weight on #050505 void */
  readonly ramp: string;
  /** Optional structural glyphs used along high-gradient facial edges */
  readonly edgeGlyphs?: string;
}

export const PURE_ASCII_PALETTES: Record<PureAsciiPaletteId, PureAsciiPaletteConfig> = {
  mixed: {
    id: 'mixed',
    label: 'Mixed',
    description: 'High-definition mixed typographic ramp with edge glyphs',
    ramp: " .'`^,:;~-_+<>i!lI?/|()1{}[]rcvunxzjftLCJUYXZO0Qoahkbdpwm*WMB#@",
    edgeGlyphs: '/\\|-_)(',
  },
  alphanumeric: {
    id: 'alphanumeric',
    label: 'Alpha',
    description: 'Alphanumeric characters ordered by ink weight',
    ramp: ' .:-i1tfLCG08@abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
    edgeGlyphs: 'Il1|/\\',
  },
  numeric: {
    id: 'numeric',
    label: 'Numeric',
    description: 'Calibrated numeric 0–9 typographic ramp',
    ramp: ' .:-1723546908',
    edgeGlyphs: '174',
  },
  binary: {
    id: 'binary',
    label: 'Binary',
    description: 'Pure 0 and 1 typographic matrix',
    ramp: ' .01',
    edgeGlyphs: '10',
  },
  symbols: {
    id: 'symbols',
    label: 'Symbols',
    description: 'Dense punctuation and structural symbols',
    ramp: " .'`·,:;-~=+*<>|/\\()[]{}#%@",
    edgeGlyphs: '/\\|()',
  },
};

export interface PureAsciiQualityConfig {
  readonly id: AsciiQualityPreset;
  readonly label: string;
  readonly desktopCols: number;
  readonly mobileCols: number;
  readonly minCellPx: number;
}

export const PURE_ASCII_QUALITY_PRESETS: Record<
  AsciiQualityPreset,
  PureAsciiQualityConfig
> = {
  balanced: {
    id: 'balanced',
    label: 'Balanced',
    desktopCols: 210,
    mobileCols: 108,
    minCellPx: 3.6,
  },
  high: {
    id: 'high',
    label: 'High',
    desktopCols: 290,
    mobileCols: 146,
    minCellPx: 2.8,
  },
  ultra: {
    id: 'ultra',
    label: 'Ultra',
    desktopCols: 370,
    mobileCols: 184,
    minCellPx: 2.2,
  },
};

export interface PureAsciiSettings {
  readonly quality: AsciiQualityPreset;
  readonly paletteId: PureAsciiPaletteId;
  readonly contrast: number;
  readonly brightness: number;
  readonly gamma: number;
  readonly dither: boolean;
}

export const DEFAULT_PURE_ASCII_SETTINGS: PureAsciiSettings = {
  quality: 'high',
  paletteId: 'mixed',
  contrast: 1.08,
  brightness: 0.01,
  gamma: 0.94,
  dither: true,
};
