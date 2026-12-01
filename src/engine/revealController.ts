import type { RevealPhase, RevealSnapshot } from '../types/reveal';

type RevealListener = (snapshot: RevealSnapshot) => void;

export interface RevealControllerCallbacks {
  readonly onPhaseChange?: (phase: RevealPhase) => void;
}

const PREPARING_MS = 550;
const PORTRAIT_TRANSITION_MS = 1400;
const LETTER_INTRO_MS = 600;
const PARAGRAPH_STEP_MS = 1200;

/**
 * Controls the Phase 07 finale sequence:
 * IDLE -> PREPARING -> PORTRAIT_TRANSITION -> LETTER_INTRODUCTION -> LETTER_REVEAL -> COMPLETE.
 * Uses token-guarded timers so cancel(), replay(), skipToComplete(), and dispose()
 * never leave orphaned callbacks.
 */
export class FinalRevealController {
  private phase: RevealPhase = 'IDLE';
  private revealedCount = 0;
  private readonly totalParagraphs: number;
  private completedInSession = false;
  private reducedMotion = false;
  private runToken = 0;
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private readonly listeners = new Set<RevealListener>();
  private readonly callbacks: RevealControllerCallbacks;

  constructor(
    totalParagraphs: number,
    options?: {
      reducedMotion?: boolean;
      completedInSession?: boolean;
      callbacks?: RevealControllerCallbacks;
    },
  ) {
    this.totalParagraphs = Math.max(0, totalParagraphs);
    this.reducedMotion = options?.reducedMotion ?? false;
    this.completedInSession = options?.completedInSession ?? false;
    this.callbacks = options?.callbacks ?? {};
  }

  public getSnapshot(): RevealSnapshot {
    return {
      phase: this.phase,
      revealedCount: this.revealedCount,
      totalParagraphs: this.totalParagraphs,
      allRevealed: this.revealedCount >= this.totalParagraphs,
      completedInSession: this.completedInSession,
    };
  }

  public subscribe(listener: RevealListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (reduced && this.phase !== 'IDLE' && this.phase !== 'COMPLETE') {
      this.skipToComplete();
    }
  }

  public start(): void {
    this.clearTimer();
    const token = ++this.runToken;

    if (this.reducedMotion) {
      this.revealedCount = this.totalParagraphs;
      this.completedInSession = true;
      this.setPhase('COMPLETE');
      return;
    }

    this.revealedCount = 0;
    this.setPhase('PREPARING');

    this.schedule(token, PREPARING_MS, () => {
      this.setPhase('PORTRAIT_TRANSITION');

      this.schedule(token, PORTRAIT_TRANSITION_MS, () => {
        this.setPhase('LETTER_INTRODUCTION');

        this.schedule(token, LETTER_INTRO_MS, () => {
          this.setPhase('LETTER_REVEAL');
          this.advanceParagraphs(token);
        });
      });
    });
  }

  public revealAll(): void {
    this.clearTimer();
    this.runToken++;
    this.revealedCount = this.totalParagraphs;
    this.completedInSession = true;
    this.setPhase('COMPLETE');
  }

  public skipToComplete(): void {
    this.revealAll();
  }

  public replay(): void {
    this.cancel();
    this.start();
  }

  public cancel(): void {
    this.clearTimer();
    this.runToken++;
    this.revealedCount = 0;
    this.setPhase('IDLE');
  }

  public dispose(): void {
    this.clearTimer();
    this.runToken++;
    this.listeners.clear();
  }

  private advanceParagraphs(token: number): void {
    if (token !== this.runToken) {
      return;
    }

    if (this.revealedCount < this.totalParagraphs) {
      this.revealedCount++;
      this.emit();
    }

    if (this.revealedCount >= this.totalParagraphs) {
      this.completedInSession = true;
      this.setPhase('COMPLETE');
      return;
    }

    this.schedule(token, PARAGRAPH_STEP_MS, () => {
      this.advanceParagraphs(token);
    });
  }

  private schedule(token: number, delayMs: number, fn: () => void): void {
    this.clearTimer();
    this.timerId = setTimeout(() => {
      if (token !== this.runToken) {
        return;
      }
      this.timerId = null;
      fn();
    }, Math.max(0, delayMs));
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private setPhase(next: RevealPhase): void {
    this.phase = next;
    this.callbacks.onPhaseChange?.(next);
    this.emit();
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }
}

