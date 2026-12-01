export type RevealPhase =
  | 'IDLE'
  | 'PREPARING'
  | 'PORTRAIT_TRANSITION'
  | 'LETTER_INTRODUCTION'
  | 'LETTER_REVEAL'
  | 'COMPLETE';

export interface FinalLetterConfig {
  /** Indicates this copy is editable placeholder text rather than factual correspondence */
  readonly isPlaceholder: boolean;
  readonly openingLine: string;
  readonly paragraphs: readonly string[];
  readonly closingLine: string;
  readonly signature?: string;
  readonly finalNote?: string;
}

export interface RevealSnapshot {
  readonly phase: RevealPhase;
  readonly revealedCount: number;
  readonly totalParagraphs: number;
  readonly allRevealed: boolean;
  readonly completedInSession: boolean;
}

