export type SoundtrackScene =
  | 'opening'
  | 'portrait'
  | 'transition'
  | 'particles'
  | 'finale';

export interface ScoreBar {
  readonly barIndex: number;
  readonly chordName: string;
  /** Sustained string pad frequencies (Hz) */
  readonly padNotes: readonly number[];
  /** Left-hand felt piano arpeggio frequencies (Hz) on eighth-note slots */
  readonly arpeggio: readonly (number | null)[];
  /** Right-hand lyrical piano melody frequencies (Hz) on eighth-note slots */
  readonly melody: readonly (number | null)[];
  /** Delicate plucked texture notes (Hz) on eighth-note slots */
  readonly pluck: readonly (number | null)[];
}

export interface SceneDynamics {
  readonly masterScale: number;
  readonly pianoScale: number;
  readonly stringScale: number;
  readonly pluckScale: number;
  readonly melodySparse: boolean;
}

export const SOUNDTRACK_TITLE = 'A Little Closer';
export const SOUNDTRACK_BPM = 68;
export const EIGHTH_NOTE_SEC = 60 / SOUNDTRACK_BPM / 2;

export const SCENE_DYNAMICS: Record<SoundtrackScene, SceneDynamics> = {
  opening: {
    masterScale: 0.78,
    pianoScale: 0.85,
    stringScale: 0.25,
    pluckScale: 0.55,
    melodySparse: true,
  },
  portrait: {
    masterScale: 1.0,
    pianoScale: 1.0,
    stringScale: 0.6,
    pluckScale: 0.65,
    melodySparse: false,
  },
  transition: {
    masterScale: 0.95,
    pianoScale: 0.9,
    stringScale: 0.72,
    pluckScale: 0.75,
    melodySparse: false,
  },
  particles: {
    masterScale: 0.96,
    pianoScale: 0.88,
    stringScale: 0.82,
    pluckScale: 0.8,
    melodySparse: false,
  },
  finale: {
    masterScale: 0.72,
    pianoScale: 0.78,
    stringScale: 0.92,
    pluckScale: 0.45,
    melodySparse: true,
  },
};

// Frequencies (Hz) in F Major / D Minor (warm, intimate register)
const N = {
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
} as const;

/**
 * 16-bar original romantic composition ("A Little Closer"):
 * Bars 1–4: Introduction (delicate piano & space)
 * Bars 5–8: Main Theme (warm, memorable melody)
 * Bars 9–12: Emotional Development (longing & gratitude across distance)
 * Bars 13–16: Harmonic Resolution (peaceful return home)
 */
export const SCORE_BARS: readonly ScoreBar[] = [
  // Section A: Introduction (Bars 1-4)
  {
    barIndex: 0,
    chordName: 'Fmaj7',
    padNotes: [N.F3, N.C4, N.E4],
    arpeggio: [N.F3, N.C4, N.E4, N.A4, N.C4, N.E4, null, null],
    melody: [null, null, null, null, N.A4, null, N.C5, null],
    pluck: [null, null, N.A4, null, null, null, N.E4, null],
  },
  {
    barIndex: 1,
    chordName: 'C/E',
    padNotes: [N.E3, N.C4, N.G4],
    arpeggio: [N.E3, N.C4, N.G4, N.C4, N.E4, null, null, null],
    melody: [N.G4, null, null, N.E4, N.G4, null, null, null],
    pluck: [null, N.E4, null, null, null, N.C4, null, null],
  },
  {
    barIndex: 2,
    chordName: 'Dm9',
    padNotes: [N.D3, N.A3, N.E4],
    arpeggio: [N.D3, N.A3, N.E4, N.F4, N.A4, N.E4, null, null],
    melody: [N.F4, null, N.E4, null, N.D4, null, N.E4, null],
    pluck: [null, null, N.A4, null, null, null, N.F4, null],
  },
  {
    barIndex: 3,
    chordName: 'Bbmaj7',
    padNotes: [N.Bb2, N.F3, N.D4],
    arpeggio: [N.Bb2, N.F3, N.A3, N.D4, N.F4, null, null, null],
    melody: [N.F4, null, null, null, N.D4, null, N.C4, null],
    pluck: [null, N.D4, null, null, null, N.A3, null, null],
  },

  // Section B: Main Theme (Bars 5-8)
  {
    barIndex: 4,
    chordName: 'Fmaj7',
    padNotes: [N.F3, N.A3, N.E4],
    arpeggio: [N.F3, N.C4, N.A4, N.C4, N.E4, N.A4, N.C4, null],
    melody: [N.A4, null, N.C5, N.D5, N.C5, null, N.A4, null],
    pluck: [null, N.E4, null, null, N.G4, null, null, null],
  },
  {
    barIndex: 5,
    chordName: 'Am7',
    padNotes: [N.A3, N.E4, N.G4],
    arpeggio: [N.A3, N.E4, N.G4, N.C5, N.E4, N.G4, null, null],
    melody: [N.G4, null, N.E4, null, N.G4, null, N.A4, null],
    pluck: [null, null, N.C5, null, null, N.E4, null, null],
  },
  {
    barIndex: 6,
    chordName: 'Gm9',
    padNotes: [N.G3, N.D4, N.A4],
    arpeggio: [N.G3, N.D4, N.F4, N.A4, N.D4, N.F4, null, null],
    melody: [N.Bb4, null, N.A4, N.G4, N.F4, null, N.G4, null],
    pluck: [null, N.D4, null, null, null, N.A4, null, null],
  },
  {
    barIndex: 7,
    chordName: 'C9sus4',
    padNotes: [N.C3, N.G3, N.D4],
    arpeggio: [N.C3, N.G3, N.Bb3, N.D4, N.E4, null, N.G3, null],
    melody: [N.A4, null, null, N.G4, N.E4, null, null, null],
    pluck: [null, null, N.F4, null, null, N.D4, null, null],
  },

  // Section C: Emotional Development (Bars 9-12)
  {
    barIndex: 8,
    chordName: 'Dm9',
    padNotes: [N.D3, N.A3, N.E4],
    arpeggio: [N.D3, N.A3, N.E4, N.F4, N.A4, N.C5, N.A4, null],
    melody: [N.D5, null, N.C5, null, N.A4, null, N.F4, null],
    pluck: [null, N.E4, null, null, N.E5, null, null, null],
  },
  {
    barIndex: 9,
    chordName: 'Bbmaj7',
    padNotes: [N.Bb2, N.F3, N.A3],
    arpeggio: [N.Bb2, N.F3, N.A3, N.D4, N.F4, N.A4, null, null],
    melody: [N.F4, null, N.G4, N.A4, N.D5, null, N.C5, null],
    pluck: [null, null, N.D4, null, null, N.A4, null, null],
  },
  {
    barIndex: 10,
    chordName: 'F/A',
    padNotes: [N.A3, N.F4, N.C5],
    arpeggio: [N.A3, N.C4, N.F4, N.A4, N.C5, N.F4, null, null],
    melody: [N.F5, null, N.E5, null, N.C5, null, N.A4, null],
    pluck: [null, N.C4, null, null, null, N.A4, null, null],
  },
  {
    barIndex: 11,
    chordName: 'Gm7',
    padNotes: [N.G3, N.D4, N.F4],
    arpeggio: [N.G3, N.D4, N.F4, N.Bb4, N.F4, N.D4, null, null],
    melody: [N.Bb4, null, N.A4, null, N.G4, null, N.F4, null],
    pluck: [null, null, N.Bb4, null, null, N.D4, null, null],
  },

  // Section D: Harmonic Resolution (Bars 13-16)
  {
    barIndex: 12,
    chordName: 'Bbmaj7',
    padNotes: [N.Bb2, N.F3, N.D4],
    arpeggio: [N.Bb2, N.F3, N.D4, N.F4, N.A4, N.D4, null, null],
    melody: [N.D5, null, N.C5, null, N.A4, null, null, null],
    pluck: [null, N.A3, null, null, null, N.F4, null, null],
  },
  {
    barIndex: 13,
    chordName: 'C6',
    padNotes: [N.C3, N.G3, N.E4],
    arpeggio: [N.C3, N.G3, N.E4, N.A4, N.G4, N.E4, null, null],
    melody: [N.G4, null, N.A4, null, N.C5, null, N.E4, null],
    pluck: [null, null, N.A4, null, null, N.C4, null, null],
  },
  {
    barIndex: 14,
    chordName: 'Dm7',
    padNotes: [N.D3, N.A3, N.F4],
    arpeggio: [N.D3, N.A3, N.C4, N.F4, N.A4, null, null, null],
    melody: [N.F4, null, N.G4, null, N.A4, null, null, null],
    pluck: [null, N.D4, null, null, null, N.C4, null, null],
  },
  {
    barIndex: 15,
    chordName: 'Fmaj9',
    padNotes: [N.F3, N.C4, N.G4],
    arpeggio: [N.F3, N.C4, N.E4, N.G4, N.A4, null, null, null],
    melody: [N.C5, null, null, null, N.A4, null, null, null],
    pluck: [null, null, N.E4, null, null, null, N.G4, null],
  },
];

