import type { AudioStatus } from '../types/experience';
import {
  EIGHTH_NOTE_SEC,
  SCENE_DYNAMICS,
  SCORE_BARS,
  SOUNDTRACK_TITLE,
  type SoundtrackScene,
} from './soundtrackScore';

type AudioListener = (status: AudioStatus) => void;

interface AudioContextWindow extends Window {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

const LOOKAHEAD_MS = 110;
const SCHEDULE_AHEAD_SEC = 0.28;

/**
 * Multi-voice Web Audio soundtrack engine for "A Little Closer".
 * Requires explicit user activation (never autoplays), supports play/pause,
 * mute/unmute, volume control, experience-aware scene dynamics, and clean disposal.
 */
export class AudioEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sceneGain: GainNode | null = null;
  private pianoBus: GainNode | null = null;
  private stringBus: GainNode | null = null;
  private pluckBus: GainNode | null = null;
  private reverbBus: GainNode | null = null;

  private status: AudioStatus;
  private volume = 0.72;
  private muted = false;
  private scene: SoundtrackScene = 'opening';
  private listeners = new Set<AudioListener>();

  private schedulerTimer: ReturnType<typeof setInterval> | null = null;
  private nextNoteTime = 0;
  private currentStep = 0; // 0..127 (16 bars * 8 eighth-notes)

  constructor() {
    this.status = this.isSupported() ? 'locked' : 'unsupported';
  }

  public getTitle(): string {
    return SOUNDTRACK_TITLE;
  }

  public isSupported(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    const win = window as AudioContextWindow;
    return typeof (win.AudioContext ?? win.webkitAudioContext) === 'function';
  }

  public getStatus(): AudioStatus {
    return this.status;
  }

  public getVolume(): number {
    return this.volume;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getScene(): SoundtrackScene {
    return this.scene;
  }

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public async activate(): Promise<AudioStatus> {
    if (!this.isSupported()) {
      this.setStatus('unsupported');
      return this.status;
    }

    if (this.status === 'active') {
      return this.status;
    }

    this.setStatus('activating');

    try {
      let ctx = this.context;
      if (!ctx) {
        const win = window as AudioContextWindow;
        const AudioCtor = win.AudioContext ?? win.webkitAudioContext;
        if (!AudioCtor) {
          this.setStatus('unsupported');
          return this.status;
        }
        ctx = new AudioCtor();
        this.context = ctx;
        this.setupAudioGraph(ctx);
      }

      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      this.muted = false;
      this.rampMasterGain(this.volume, 0.9);
      this.applySceneDynamics(this.scene, 0.8);
      this.startScheduler();
      this.setStatus('active');
    } catch {
      this.setStatus('locked');
    }

    return this.status;
  }

  public async pause(): Promise<void> {
    if (this.status !== 'active' && this.status !== 'muted') {
      return;
    }
    this.stopScheduler();
    if (this.context && this.context.state === 'running') {
      this.rampMasterGain(0, 0.25);
      await this.context.suspend();
    }
    this.setStatus('paused');
  }

  public async resume(): Promise<void> {
    if (this.status === 'locked') {
      await this.activate();
      return;
    }
    if (this.status !== 'paused' || !this.context) {
      return;
    }
    if (this.context.state === 'suspended') {
      await this.context.resume();
    }
    this.nextNoteTime = this.context.currentTime + 0.08;
    this.startScheduler();
    this.rampMasterGain(this.muted ? 0 : this.volume, 0.65);
    this.setStatus(this.muted ? 'muted' : 'active');
  }

  public async togglePlayPause(): Promise<AudioStatus> {
    if (this.status === 'locked') {
      return this.activate();
    }
    if (this.status === 'active' || this.status === 'muted') {
      await this.pause();
      return this.status;
    }
    if (this.status === 'paused') {
      await this.resume();
      return this.status;
    }
    return this.status;
  }

  public mute(): void {
    if (this.status !== 'active' && this.status !== 'paused') {
      return;
    }
    this.muted = true;
    this.rampMasterGain(0, 0.22);
    if (this.status === 'active') {
      this.setStatus('muted');
    }
  }

  public async unmute(): Promise<void> {
    if (this.status === 'locked') {
      await this.activate();
      return;
    }
    this.muted = false;
    if (this.status === 'paused') {
      await this.resume();
      return;
    }
    if (this.status !== 'muted' || !this.context) {
      return;
    }
    if (this.context.state === 'suspended') {
      await this.context.resume();
    }
    this.rampMasterGain(this.volume, 0.4);
    this.setStatus('active');
  }

  public async toggleMute(): Promise<AudioStatus> {
    if (this.muted || this.status === 'muted') {
      await this.unmute();
      return this.status;
    }
    if (this.status === 'active') {
      this.mute();
      return this.status;
    }
    if (this.status === 'locked') {
      return this.activate();
    }
    return this.status;
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.min(Math.max(nextVolume, 0), 1);
    if (this.status === 'active' && !this.muted) {
      this.rampMasterGain(this.volume, 0.12);
    }
  }

  public setScene(nextScene: SoundtrackScene): void {
    if (this.scene === nextScene) {
      return;
    }
    this.scene = nextScene;
    this.applySceneDynamics(nextScene, 1.4);
  }

  public playTransitionCue(pitchHz = 440): void {
    if (this.status !== 'active' || this.muted || !this.context || !this.pianoBus) {
      return;
    }
    try {
      this.schedulePianoNote(
        this.context,
        this.context.currentTime + 0.02,
        pitchHz,
        0.16,
        1.4,
      );
    } catch {
      // Ignore transient Web Audio scheduling errors
    }
  }

  public dispose(): void {
    this.stopScheduler();

    this.masterGain?.disconnect();
    this.sceneGain?.disconnect();
    this.pianoBus?.disconnect();
    this.stringBus?.disconnect();
    this.pluckBus?.disconnect();
    this.reverbBus?.disconnect();

    this.masterGain = null;
    this.sceneGain = null;
    this.pianoBus = null;
    this.stringBus = null;
    this.pluckBus = null;
    this.reverbBus = null;

    if (this.context) {
      void this.context.close();
      this.context = null;
    }

    this.listeners.clear();
  }

  private setupAudioGraph(ctx: AudioContext): void {
    const master = ctx.createGain();
    master.gain.value = 0;

    const scene = ctx.createGain();
    scene.gain.value = SCENE_DYNAMICS[this.scene].masterScale;

    const piano = ctx.createGain();
    piano.gain.value = SCENE_DYNAMICS[this.scene].pianoScale;

    const strings = ctx.createGain();
    strings.gain.value = SCENE_DYNAMICS[this.scene].stringScale;

    const pluck = ctx.createGain();
    pluck.gain.value = SCENE_DYNAMICS[this.scene].pluckScale;

    // Warm intimate room reverb bus using filtered dual delay lines
    const reverbIn = ctx.createGain();
    reverbIn.gain.value = 0.28;

    const delayL = ctx.createDelay(1);
    delayL.delayTime.value = 0.19;
    const delayR = ctx.createDelay(1);
    delayR.delayTime.value = 0.31;

    const fbL = ctx.createGain();
    fbL.gain.value = 0.26;
    const fbR = ctx.createGain();
    fbR.gain.value = 0.24;

    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 1150;

    reverbIn.connect(delayL);
    reverbIn.connect(delayR);
    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(delayL);

    delayL.connect(damp);
    delayR.connect(damp);
    damp.connect(scene);

    piano.connect(scene);
    piano.connect(reverbIn);
    strings.connect(scene);
    strings.connect(reverbIn);
    pluck.connect(scene);
    pluck.connect(reverbIn);

    scene.connect(master);
    master.connect(ctx.destination);

    this.masterGain = master;
    this.sceneGain = scene;
    this.pianoBus = piano;
    this.stringBus = strings;
    this.pluckBus = pluck;
    this.reverbBus = reverbIn;
  }

  private startScheduler(): void {
    if (this.schedulerTimer !== null || !this.context) {
      return;
    }
    this.nextNoteTime = this.context.currentTime + 0.06;
    this.schedulerTimer = setInterval(() => {
      this.schedulerTick();
    }, LOOKAHEAD_MS);
  }

  private stopScheduler(): void {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private schedulerTick(): void {
    const ctx = this.context;
    if (!ctx || this.status !== 'active') {
      return;
    }

    while (this.nextNoteTime < ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      this.scheduleStep(ctx, this.currentStep, this.nextNoteTime);
      this.nextNoteTime += EIGHTH_NOTE_SEC;
      this.currentStep = (this.currentStep + 1) % (SCORE_BARS.length * 8);
    }
  }

  private scheduleStep(ctx: AudioContext, step: number, time: number): void {
    const barIdx = Math.floor(step / 8);
    const slot = step % 8;
    const bar = SCORE_BARS[barIdx];
    const dyn = SCENE_DYNAMICS[this.scene];

    if (slot === 0) {
      this.scheduleStringPad(ctx, time, bar.padNotes, EIGHTH_NOTE_SEC * 8);
    }

    const arpFreq = bar.arpeggio[slot];
    if (arpFreq) {
      this.schedulePianoNote(ctx, time, arpFreq, 0.14, 2.3);
    }

    const melFreq = bar.melody[slot];
    if (melFreq && (!dyn.melodySparse || slot % 2 === 0)) {
      this.schedulePianoNote(ctx, time, melFreq, 0.21, 3.0);
    }

    const pluckFreq = bar.pluck[slot];
    if (pluckFreq) {
      this.schedulePluckNote(ctx, time, pluckFreq, 0.09);
    }
  }

  private schedulePianoNote(
    ctx: AudioContext,
    time: number,
    freq: number,
    velocity: number,
    durationSec: number,
  ): void {
    if (!this.pianoBus) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1750, time);
    filter.frequency.exponentialRampToValueAtTime(420, time + Math.min(durationSec, 1.4));

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(velocity, time + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, time + durationSec);

    const fund = ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, time);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, time);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, time);

    fund.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(this.pianoBus);

    fund.start(time);
    overtone.start(time);
    fund.stop(time + durationSec + 0.05);
    overtone.stop(time + durationSec + 0.05);
  }

  private scheduleStringPad(
    ctx: AudioContext,
    time: number,
    notes: readonly number[],
    barDurationSec: number,
  ): void {
    if (!this.stringBus) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.07, time + 1.15);
    env.gain.setValueAtTime(0.065, time + barDurationSec - 0.8);
    env.gain.exponentialRampToValueAtTime(0.0001, time + barDurationSec + 0.7);

    filter.connect(env);
    env.connect(this.stringBus);

    for (const freq of notes) {
      const oscA = ctx.createOscillator();
      oscA.type = 'triangle';
      oscA.frequency.setValueAtTime(freq, time);
      oscA.detune.setValueAtTime(-5, time);

      const oscB = ctx.createOscillator();
      oscB.type = 'sine';
      oscB.frequency.setValueAtTime(freq, time);
      oscB.detune.setValueAtTime(5, time);

      oscA.connect(filter);
      oscB.connect(filter);
      oscA.start(time);
      oscB.start(time);
      oscA.stop(time + barDurationSec + 0.75);
      oscB.stop(time + barDurationSec + 0.75);
    }
  }

  private schedulePluckNote(
    ctx: AudioContext,
    time: number,
    freq: number,
    velocity: number,
  ): void {
    if (!this.pluckBus) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(980, time);
    filter.frequency.exponentialRampToValueAtTime(320, time + 0.55);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(velocity, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.65);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.pluckBus);

    osc.start(time);
    osc.stop(time + 0.7);
  }

  private applySceneDynamics(scene: SoundtrackScene, durationSec: number): void {
    if (!this.context) return;
    const now = this.context.currentTime;
    const dyn = SCENE_DYNAMICS[scene];
    const tc = durationSec / 3;

    this.sceneGain?.gain.setTargetAtTime(dyn.masterScale, now, tc);
    this.pianoBus?.gain.setTargetAtTime(dyn.pianoScale, now, tc);
    this.stringBus?.gain.setTargetAtTime(dyn.stringScale, now, tc);
    this.pluckBus?.gain.setTargetAtTime(dyn.pluckScale, now, tc);
  }

  private rampMasterGain(target: number, durationSec: number): void {
    if (!this.context || !this.masterGain) {
      return;
    }
    const now = this.context.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target * 0.45, now, durationSec / 3);
  }

  private setStatus(next: AudioStatus): void {
    if (this.status === next) {
      return;
    }
    this.status = next;
    for (const listener of this.listeners) {
      listener(next);
    }
  }
}
