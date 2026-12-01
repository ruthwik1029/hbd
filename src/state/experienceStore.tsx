import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import {
  getMemoryById,
  getMemoryByPortraitId,
  INITIAL_MEMORY_ID,
} from '../config/memories';
import {
  DEFAULT_PARTICLE_SETTINGS,
} from '../config/particleConfig';
import {
  DEFAULT_PURE_ASCII_SETTINGS,
  type PureAsciiSettings,
} from '../config/pureAscii';
import {
  getPortraitById,
} from '../config/portraits';
import { AudioEngine } from '../engine/audioEngine';
import { SOUNDTRACK_TITLE, type SoundtrackScene } from '../engine/soundtrackScore';
import { buildManualCalibrationResult } from '../engine/faceGeometry';
import { portraitFaceLandmarker } from '../engine/faceLandmarker';
import {
  createInitialMemoryState,
  MemoryTransitionCoordinator,
  resolveMemoryNavigation,
  stepMemoryState,
} from '../engine/memoryController';
import { getMemoryTransitionDuration } from '../engine/memoryTransitions';
import { useSystemReducedMotion } from '../hooks/useReducedMotion';
import {
  DEFAULT_AURORA_SETTINGS,
  DEFAULT_COLOR_GRADING,
  type AuroraSettings,
  type ColorGradingSettings,
  type FramePerformanceTelemetry,
} from '../types/aurora';
import type {
  AsciiPaletteId,
  AsciiQualityPreset,
  AssetLoadStatus,
  AudioStatus,
  CanvasExtensionHook,
  ExperiencePhase,
  PortraitAsset,
  PortraitId,
  RenderMode,
} from '../types/experience';
import type {
  BlinkState,
  ExpressionId,
  ExpressionSettings,
  FaceAnalysisResult,
  FacialCalibrationSettings,
  GazeState,
  ManualEyeCalibrationInput,
} from '../types/facial';
import type { MemoryEntry, MemorySequenceState } from '../types/memory';
import type {
  ParticleSettings,
  ParticleTelemetry,
} from '../types/particle';

export interface GridMetrics {
  readonly cols: number;
  readonly rows: number;
  readonly charCount: number;
  readonly densityPerKpx: number;
  readonly computeMs: number;
}

export interface FacialTelemetry {
  readonly gaze: GazeState;
  readonly blink: BlinkState;
  readonly expressionState: ExpressionId;
}

export interface ExperienceState {
  readonly hasEnteredExperience: boolean;
  readonly activePortraitId: PortraitId;
  readonly phase: ExperiencePhase;
  readonly assetStatus: AssetLoadStatus;
  readonly assetError: string | null;
  readonly audioStatus: AudioStatus;
  readonly audioVolume: number;
  readonly reducedMotionOverride: boolean | null;
  readonly renderMode: RenderMode;
  readonly targetAsciiMix: number;
  readonly paletteId: AsciiPaletteId;
  readonly qualityPreset: AsciiQualityPreset;
  readonly detailBoost: boolean;
  readonly calibrationOpen: boolean;
  readonly gridMetrics: GridMetrics | null;
  readonly pureAsciiSettings: PureAsciiSettings;
  readonly pureAsciiMetrics: GridMetrics | null;
  readonly pureAsciiVerified: boolean;
  readonly faceAnalysis: FaceAnalysisResult | null;
  readonly facialCalibration: FacialCalibrationSettings;
  readonly expressionSettings: ExpressionSettings;
  readonly particleSettings: ParticleSettings;
  readonly particleCommandNonce: { readonly type: 'disintegrate' | 'reconstruct' | 'reset'; readonly seq: number } | null;
  readonly particleTelemetry: ParticleTelemetry | null;
  readonly colorGrading: ColorGradingSettings;
  readonly auroraSettings: AuroraSettings;
  readonly auroraWaveNonce: number;
  readonly perfTelemetry: FramePerformanceTelemetry | null;
  readonly perfTestActive: boolean;
  readonly facialTelemetry: FacialTelemetry | null;
  readonly memoryState: MemorySequenceState;
  readonly extensionHooks: readonly CanvasExtensionHook[];
}

type ExperienceAction =
  | { type: 'ENTER_EXPERIENCE' }
  | { type: 'SELECT_PORTRAIT'; portraitId: PortraitId }
  | { type: 'SELECT_MEMORY'; memoryId: string }
  | { type: 'STEP_MEMORY'; direction: 'prev' | 'next' }
  | { type: 'SET_MEMORY_TRANSITION_IDLE' }
  | { type: 'TRIGGER_PHASE07_HANDOFF' }
  | { type: 'EXIT_PHASE07_HANDOFF' }
  | { type: 'MARK_FINALE_COMPLETED' }
  | { type: 'SET_ASSET_STATUS'; status: AssetLoadStatus; error?: string | null }
  | { type: 'SET_PHASE'; phase: ExperiencePhase }
  | { type: 'SET_AUDIO_STATUS'; status: AudioStatus }
  | { type: 'SET_AUDIO_VOLUME'; volume: number }
  | { type: 'SET_REDUCED_MOTION_OVERRIDE'; value: boolean }
  | { type: 'SET_RENDER_MODE'; mode: RenderMode }
  | { type: 'SET_CUSTOM_ASCII_MIX'; mix: number }
  | { type: 'SET_PALETTE'; paletteId: AsciiPaletteId }
  | { type: 'SET_QUALITY'; qualityPreset: AsciiQualityPreset }
  | { type: 'TOGGLE_DETAIL_BOOST' }
  | { type: 'TOGGLE_CALIBRATION' }
  | { type: 'SET_GRID_METRICS'; metrics: GridMetrics }
  | { type: 'UPDATE_PURE_ASCII_SETTINGS'; patch: Partial<PureAsciiSettings> }
  | { type: 'SET_PURE_ASCII_METRICS'; metrics: GridMetrics }
  | { type: 'SET_PURE_ASCII_VERIFIED'; verified: boolean }
  | { type: 'SET_FACE_ANALYSIS'; analysis: FaceAnalysisResult | null }
  | { type: 'UPDATE_FACIAL_CALIBRATION'; patch: Partial<FacialCalibrationSettings> }
  | { type: 'UPDATE_EXPRESSION_SETTINGS'; patch: Partial<ExpressionSettings> }
  | { type: 'RESET_EXPRESSION_NEUTRAL' }
  | { type: 'UPDATE_PARTICLE_SETTINGS'; patch: Partial<ParticleSettings> }
  | { type: 'ISSUE_PARTICLE_COMMAND'; command: 'disintegrate' | 'reconstruct' | 'reset' }
  | { type: 'SET_PARTICLE_TELEMETRY'; telemetry: ParticleTelemetry }
  | { type: 'UPDATE_COLOR_GRADING'; patch: Partial<ColorGradingSettings> }
  | { type: 'UPDATE_AURORA_SETTINGS'; patch: Partial<AuroraSettings> }
  | { type: 'TRIGGER_AURORA_WAVE' }
  | { type: 'SET_PERF_TELEMETRY'; telemetry: FramePerformanceTelemetry }
  | { type: 'TOGGLE_PERF_TEST' }
  | { type: 'SET_FACIAL_TELEMETRY'; telemetry: FacialTelemetry }
  | { type: 'REGISTER_HOOK'; hook: CanvasExtensionHook }
  | { type: 'UNREGISTER_HOOK'; hookId: string };

function mixForRenderMode(mode: RenderMode): number {
  switch (mode) {
    case 'pure-ascii':
    case 'ascii':
      return 1;
    case 'hybrid':
      return 0.56;
    case 'photo':
      return 0;
  }
}

const INITIAL_PORTRAIT_ID: PortraitId = 'photo-01';

const INITIAL_STATE: ExperienceState = {
  hasEnteredExperience: false,
  activePortraitId: INITIAL_PORTRAIT_ID,
  phase: 'initializing',
  assetStatus: 'idle',
  assetError: null,
  audioStatus: 'locked',
  audioVolume: 0.72,
  reducedMotionOverride: null,
  renderMode: 'pure-ascii',
  targetAsciiMix: 1,
  paletteId: 'detailed',
  qualityPreset: 'high',
  detailBoost: true,
  calibrationOpen: false,
  gridMetrics: null,
  pureAsciiSettings: DEFAULT_PURE_ASCII_SETTINGS,
  pureAsciiMetrics: null,
  pureAsciiVerified: false,
  faceAnalysis: null,
  facialCalibration: {
    showLandmarksOverlay: false,
    showEyeRegionOverlay: false,
    gazeEnabled: true,
    blinkEnabled: true,
    eyebrowEnabled: true,
    sensitivity: 1,
    maxDisplacement: 0.75,
  },
  expressionSettings: {
    activeExpression: 'NEUTRAL',
    autoExpressions: true,
    intensity: 1,
    transitionSpeed: 1,
    eyebrowSensitivity: 1,
    eyeApertureScale: 1,
    pureAsciiExpressionBoost: 1.25,
  },
  particleSettings: DEFAULT_PARTICLE_SETTINGS,
  particleCommandNonce: null,
  particleTelemetry: null,
  colorGrading: DEFAULT_COLOR_GRADING,
  auroraSettings: DEFAULT_AURORA_SETTINGS,
  auroraWaveNonce: 0,
  perfTelemetry: null,
  perfTestActive: false,
  facialTelemetry: null,
  memoryState: createInitialMemoryState(INITIAL_MEMORY_ID),
  extensionHooks: [],
};

function experienceReducer(
  state: ExperienceState,
  action: ExperienceAction,
): ExperienceState {
  switch (action.type) {
    case 'ENTER_EXPERIENCE':
      return { ...state, hasEnteredExperience: true };
    case 'SELECT_PORTRAIT': {
      if (action.portraitId === state.activePortraitId) {
        return state;
      }
      const nextMemory = getMemoryByPortraitId(action.portraitId);
      return {
        ...state,
        activePortraitId: action.portraitId,
        assetStatus: 'loading',
        assetError: null,
        memoryState: resolveMemoryNavigation(
          state.memoryState,
          nextMemory.id,
          'direct',
        ),
      };
    }
    case 'SELECT_MEMORY': {
      const nextMemoryState = resolveMemoryNavigation(
        state.memoryState,
        action.memoryId,
        'direct',
      );
      if (nextMemoryState === state.memoryState) {
        return state;
      }
      const memory = getMemoryById(nextMemoryState.activeMemoryId);
      return {
        ...state,
        activePortraitId: memory.portraitId,
        assetStatus:
          memory.portraitId === state.activePortraitId ? state.assetStatus : 'loading',
        assetError: null,
        memoryState: nextMemoryState,
      };
    }
    case 'STEP_MEMORY': {
      const nextMemoryState = stepMemoryState(state.memoryState, action.direction);
      if (nextMemoryState === state.memoryState) {
        return state;
      }
      const memory = getMemoryById(nextMemoryState.activeMemoryId);
      return {
        ...state,
        activePortraitId: memory.portraitId,
        assetStatus:
          memory.portraitId === state.activePortraitId ? state.assetStatus : 'loading',
        assetError: null,
        memoryState: nextMemoryState,
      };
    }
    case 'SET_MEMORY_TRANSITION_IDLE':
      if (state.memoryState.transitionStatus === 'idle') {
        return state;
      }
      return {
        ...state,
        memoryState: {
          ...state.memoryState,
          transitionStatus: 'idle',
        },
      };
    case 'TRIGGER_PHASE07_HANDOFF':
      return {
        ...state,
        memoryState: {
          ...state.memoryState,
          phase07HandoffReady: true,
        },
      };
    case 'EXIT_PHASE07_HANDOFF':
      return {
        ...state,
        memoryState: {
          ...state.memoryState,
          phase07HandoffReady: false,
        },
      };
    case 'MARK_FINALE_COMPLETED':
      return {
        ...state,
        memoryState: {
          ...state.memoryState,
          sequenceCompleted: true,
        },
      };
    case 'SET_ASSET_STATUS':
      return {
        ...state,
        assetStatus: action.status,
        assetError: action.error ?? null,
        phase:
          action.status === 'error'
            ? 'error'
            : action.status === 'loaded'
              ? 'active'
              : state.phase,
      };
    case 'SET_PHASE':
      return { ...state, phase: action.phase };
    case 'SET_AUDIO_STATUS':
      return { ...state, audioStatus: action.status };
    case 'SET_AUDIO_VOLUME':
      return { ...state, audioVolume: action.volume };
    case 'SET_REDUCED_MOTION_OVERRIDE':
      return { ...state, reducedMotionOverride: action.value };
    case 'SET_RENDER_MODE':
      return {
        ...state,
        renderMode: action.mode,
        targetAsciiMix: mixForRenderMode(action.mode),
      };
    case 'SET_CUSTOM_ASCII_MIX': {
      const clamped = Math.min(1, Math.max(0, action.mix));
      const inferredMode: RenderMode =
        clamped >= 0.98 ? 'ascii' : clamped <= 0.02 ? 'photo' : 'hybrid';
      return {
        ...state,
        renderMode: inferredMode,
        targetAsciiMix: clamped,
      };
    }
    case 'SET_PALETTE':
      return { ...state, paletteId: action.paletteId };
    case 'SET_QUALITY':
      return { ...state, qualityPreset: action.qualityPreset };
    case 'TOGGLE_DETAIL_BOOST':
      return { ...state, detailBoost: !state.detailBoost };
    case 'TOGGLE_CALIBRATION':
      return { ...state, calibrationOpen: !state.calibrationOpen };
    case 'SET_GRID_METRICS':
      return { ...state, gridMetrics: action.metrics };
    case 'UPDATE_PURE_ASCII_SETTINGS':
      return {
        ...state,
        pureAsciiSettings: { ...state.pureAsciiSettings, ...action.patch },
      };
    case 'SET_PURE_ASCII_METRICS':
      return { ...state, pureAsciiMetrics: action.metrics };
    case 'SET_PURE_ASCII_VERIFIED':
      return { ...state, pureAsciiVerified: action.verified };
    case 'SET_FACE_ANALYSIS':
      return { ...state, faceAnalysis: action.analysis };
    case 'UPDATE_FACIAL_CALIBRATION':
      return {
        ...state,
        facialCalibration: { ...state.facialCalibration, ...action.patch },
      };
    case 'UPDATE_EXPRESSION_SETTINGS':
      return {
        ...state,
        expressionSettings: { ...state.expressionSettings, ...action.patch },
      };
    case 'RESET_EXPRESSION_NEUTRAL':
      return {
        ...state,
        expressionSettings: {
          ...state.expressionSettings,
          activeExpression: 'NEUTRAL',
        },
      };
    case 'UPDATE_PARTICLE_SETTINGS':
      return {
        ...state,
        particleSettings: { ...state.particleSettings, ...action.patch },
      };
    case 'ISSUE_PARTICLE_COMMAND':
      return {
        ...state,
        particleCommandNonce: {
          type: action.command,
          seq: (state.particleCommandNonce?.seq ?? 0) + 1,
        },
      };
    case 'SET_PARTICLE_TELEMETRY':
      return { ...state, particleTelemetry: action.telemetry };
    case 'UPDATE_COLOR_GRADING':
      return {
        ...state,
        colorGrading: { ...state.colorGrading, ...action.patch },
      };
    case 'UPDATE_AURORA_SETTINGS':
      return {
        ...state,
        auroraSettings: { ...state.auroraSettings, ...action.patch },
      };
    case 'TRIGGER_AURORA_WAVE':
      return { ...state, auroraWaveNonce: state.auroraWaveNonce + 1 };
    case 'SET_PERF_TELEMETRY':
      return { ...state, perfTelemetry: action.telemetry };
    case 'TOGGLE_PERF_TEST':
      return { ...state, perfTestActive: !state.perfTestActive };
    case 'SET_FACIAL_TELEMETRY':
      return { ...state, facialTelemetry: action.telemetry };
    case 'REGISTER_HOOK':
      return {
        ...state,
        extensionHooks: [
          ...state.extensionHooks.filter((h) => h.id !== action.hook.id),
          action.hook,
        ].sort((a, b) => a.order - b.order),
      };
    case 'UNREGISTER_HOOK':
      return {
        ...state,
        extensionHooks: state.extensionHooks.filter((h) => h.id !== action.hookId),
      };
    default:
      return state;
  }
}

export interface ExperienceContextValue {
  readonly state: ExperienceState;
  readonly activePortrait: PortraitAsset;
  readonly activeMemory: MemoryEntry;
  readonly reducedMotion: boolean;
  readonly enterExperience: () => void;
  readonly selectPortrait: (id: PortraitId) => void;
  readonly stepPortrait: (direction: 'prev' | 'next') => void;
  readonly selectMemory: (memoryId: string) => void;
  readonly nextMemory: () => void;
  readonly prevMemory: () => void;
  readonly triggerPhase07Handoff: () => void;
  readonly exitPhase07Handoff: () => void;
  readonly markFinaleCompleted: () => void;
  readonly setAssetStatus: (status: AssetLoadStatus, error?: string | null) => void;
  readonly setRenderMode: (mode: RenderMode) => void;
  readonly setCustomAsciiMix: (mix: number) => void;
  readonly setPaletteId: (paletteId: AsciiPaletteId) => void;
  readonly setQualityPreset: (quality: AsciiQualityPreset) => void;
  readonly toggleDetailBoost: () => void;
  readonly toggleCalibration: () => void;
  readonly setGridMetrics: (metrics: GridMetrics) => void;
  readonly updatePureAsciiSettings: (patch: Partial<PureAsciiSettings>) => void;
  readonly setPureAsciiMetrics: (metrics: GridMetrics) => void;
  readonly setPureAsciiVerified: (verified: boolean) => void;
  readonly setFaceAnalysis: (analysis: FaceAnalysisResult | null) => void;
  readonly updateFacialCalibration: (patch: Partial<FacialCalibrationSettings>) => void;
  readonly updateExpressionSettings: (patch: Partial<ExpressionSettings>) => void;
  readonly resetExpressionNeutral: () => void;
  readonly updateParticleSettings: (patch: Partial<ParticleSettings>) => void;
  readonly issueParticleCommand: (command: 'disintegrate' | 'reconstruct' | 'reset') => void;
  readonly setParticleTelemetry: (telemetry: ParticleTelemetry) => void;
  readonly updateColorGrading: (patch: Partial<ColorGradingSettings>) => void;
  readonly updateAuroraSettings: (patch: Partial<AuroraSettings>) => void;
  readonly triggerAuroraWave: () => void;
  readonly setPerfTelemetry: (telemetry: FramePerformanceTelemetry) => void;
  readonly togglePerfTest: () => void;
  readonly setFacialTelemetry: (telemetry: FacialTelemetry) => void;
  readonly applyManualEyeCalibration: (input: ManualEyeCalibrationInput) => void;
  readonly clearManualEyeCalibration: () => void;
  readonly activateAudio: () => Promise<AudioStatus>;
  readonly togglePlayPauseAudio: () => Promise<AudioStatus>;
  readonly toggleMuteAudio: () => Promise<AudioStatus>;
  readonly setAudioVolume: (volume: number) => void;
  readonly soundtrackTitle: string;
  readonly toggleReducedMotion: () => void;
  readonly registerExtensionHook: (hook: CanvasExtensionHook) => void;
  readonly unregisterExtensionHook: (hookId: string) => void;
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({
  children,
  initialPortraitId = INITIAL_PORTRAIT_ID,
  initialEntered = false,
}: {
  children: ReactNode;
  initialPortraitId?: PortraitId;
  initialEntered?: boolean;
}) {
  const systemReducedMotion = useSystemReducedMotion();
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const transitionCoordinatorRef = useRef<MemoryTransitionCoordinator | null>(null);

  if (!audioEngineRef.current) {
    audioEngineRef.current = new AudioEngine();
  }
  if (!transitionCoordinatorRef.current) {
    transitionCoordinatorRef.current = new MemoryTransitionCoordinator();
  }

  const initialMemory = getMemoryByPortraitId(initialPortraitId);
  const [state, dispatch] = useReducer(experienceReducer, {
    ...INITIAL_STATE,
    hasEnteredExperience: initialEntered,
    activePortraitId: initialPortraitId,
    audioStatus: audioEngineRef.current.getStatus(),
    memoryState: createInitialMemoryState(initialMemory.id),
  });

  useEffect(() => {
    if (!audioEngineRef.current) {
      audioEngineRef.current = new AudioEngine();
    }
    if (!transitionCoordinatorRef.current) {
      transitionCoordinatorRef.current = new MemoryTransitionCoordinator();
    }
    const engine = audioEngineRef.current;
    const coordinator = transitionCoordinatorRef.current;
    const unsubscribe = engine.subscribe((status) => {
      dispatch({ type: 'SET_AUDIO_STATUS', status });
    });
    return () => {
      unsubscribe();
      engine.dispose();
      coordinator.dispose();
      audioEngineRef.current = null;
      transitionCoordinatorRef.current = null;
    };
  }, []);

  const reducedMotion = state.reducedMotionOverride ?? systemReducedMotion;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.reducedMotion = String(reducedMotion);
    }
  }, [reducedMotion]);

  useEffect(() => {
    const engine = audioEngineRef.current;
    if (!engine) return;

    let scene: SoundtrackScene = 'portrait';
    if (!state.hasEnteredExperience) {
      scene = 'opening';
    } else if (state.memoryState.phase07HandoffReady) {
      scene = 'finale';
    } else if (
      state.particleTelemetry?.phase === 'DISINTEGRATING' ||
      state.particleTelemetry?.phase === 'SCATTERED' ||
      state.particleTelemetry?.phase === 'RECONSTRUCTING'
    ) {
      scene = 'particles';
    } else if (state.memoryState.transitionStatus === 'transitioning') {
      scene = 'transition';
    }

    engine.setScene(scene);
  }, [
    state.hasEnteredExperience,
    state.memoryState.phase07HandoffReady,
    state.memoryState.transitionStatus,
    state.particleTelemetry?.phase,
  ]);

  const activePortrait = useMemo(
    () => getPortraitById(state.activePortraitId),
    [state.activePortraitId],
  );

  const activeMemory = useMemo(
    () => getMemoryById(state.memoryState.activeMemoryId),
    [state.memoryState.activeMemoryId],
  );

  const enterExperience = useCallback(() => {
    audioEngineRef.current?.playTransitionCue(440);
    dispatch({ type: 'ENTER_EXPERIENCE' });
  }, []);

  const scheduleMemorySettling = useCallback(
    (memoryId: string) => {
      const target = getMemoryById(memoryId);
      const duration = getMemoryTransitionDuration(target.transitionStyle, reducedMotion);
      transitionCoordinatorRef.current?.scheduleCompletion(duration, () => {
        dispatch({ type: 'SET_MEMORY_TRANSITION_IDLE' });
      });
    },
    [reducedMotion],
  );

  const selectMemory = useCallback(
    (memoryId: string) => {
      audioEngineRef.current?.playTransitionCue(392);
      dispatch({ type: 'SELECT_MEMORY', memoryId });
      scheduleMemorySettling(memoryId);
    },
    [scheduleMemorySettling],
  );

  const nextMemory = useCallback(() => {
    const next = stepMemoryState(state.memoryState, 'next');
    if (next === state.memoryState) return;
    audioEngineRef.current?.playTransitionCue(440);
    dispatch({ type: 'STEP_MEMORY', direction: 'next' });
    scheduleMemorySettling(next.activeMemoryId);
  }, [scheduleMemorySettling, state.memoryState]);

  const prevMemory = useCallback(() => {
    const prev = stepMemoryState(state.memoryState, 'prev');
    if (prev === state.memoryState) return;
    audioEngineRef.current?.playTransitionCue(349.23);
    dispatch({ type: 'STEP_MEMORY', direction: 'prev' });
    scheduleMemorySettling(prev.activeMemoryId);
  }, [scheduleMemorySettling, state.memoryState]);

  const triggerPhase07Handoff = useCallback(() => {
    audioEngineRef.current?.playTransitionCue(523.25);
    dispatch({ type: 'TRIGGER_PHASE07_HANDOFF' });
  }, []);

  const exitPhase07Handoff = useCallback(() => {
    dispatch({ type: 'EXIT_PHASE07_HANDOFF' });
  }, []);

  const markFinaleCompleted = useCallback(() => {
    dispatch({ type: 'MARK_FINALE_COMPLETED' });
  }, []);

  const selectPortrait = useCallback(
    (portraitId: PortraitId) => {
      const memory = getMemoryByPortraitId(portraitId);
      audioEngineRef.current?.playTransitionCue(392);
      dispatch({ type: 'SELECT_PORTRAIT', portraitId });
      scheduleMemorySettling(memory.id);
    },
    [scheduleMemorySettling],
  );

  const stepPortrait = useCallback(
    (direction: 'prev' | 'next') => {
      if (direction === 'next') {
        nextMemory();
      } else {
        prevMemory();
      }
    },
    [nextMemory, prevMemory],
  );

  const setAssetStatus = useCallback(
    (status: AssetLoadStatus, error?: string | null) => {
      dispatch({ type: 'SET_ASSET_STATUS', status, error });
    },
    [],
  );

  const setRenderMode = useCallback((mode: RenderMode) => {
    audioEngineRef.current?.playTransitionCue(523.25);
    dispatch({ type: 'SET_RENDER_MODE', mode });
  }, []);

  const setCustomAsciiMix = useCallback((mix: number) => {
    dispatch({ type: 'SET_CUSTOM_ASCII_MIX', mix });
  }, []);

  const setPaletteId = useCallback((paletteId: AsciiPaletteId) => {
    dispatch({ type: 'SET_PALETTE', paletteId });
  }, []);

  const setQualityPreset = useCallback((qualityPreset: AsciiQualityPreset) => {
    dispatch({ type: 'SET_QUALITY', qualityPreset });
  }, []);

  const toggleDetailBoost = useCallback(() => {
    dispatch({ type: 'TOGGLE_DETAIL_BOOST' });
  }, []);

  const toggleCalibration = useCallback(() => {
    dispatch({ type: 'TOGGLE_CALIBRATION' });
  }, []);

  const setGridMetrics = useCallback((metrics: GridMetrics) => {
    dispatch({ type: 'SET_GRID_METRICS', metrics });
  }, []);

  const updatePureAsciiSettings = useCallback((patch: Partial<PureAsciiSettings>) => {
    dispatch({ type: 'UPDATE_PURE_ASCII_SETTINGS', patch });
  }, []);

  const setPureAsciiMetrics = useCallback((metrics: GridMetrics) => {
    dispatch({ type: 'SET_PURE_ASCII_METRICS', metrics });
  }, []);

  const setPureAsciiVerified = useCallback((verified: boolean) => {
    dispatch({ type: 'SET_PURE_ASCII_VERIFIED', verified });
  }, []);

  const setFaceAnalysis = useCallback((analysis: FaceAnalysisResult | null) => {
    dispatch({ type: 'SET_FACE_ANALYSIS', analysis });
  }, []);

  const updateFacialCalibration = useCallback(
    (patch: Partial<FacialCalibrationSettings>) => {
      dispatch({ type: 'UPDATE_FACIAL_CALIBRATION', patch });
    },
    [],
  );

  const updateExpressionSettings = useCallback(
    (patch: Partial<ExpressionSettings>) => {
      dispatch({ type: 'UPDATE_EXPRESSION_SETTINGS', patch });
    },
    [],
  );

  const resetExpressionNeutral = useCallback(() => {
    dispatch({ type: 'RESET_EXPRESSION_NEUTRAL' });
  }, []);

  const updateParticleSettings = useCallback((patch: Partial<ParticleSettings>) => {
    dispatch({ type: 'UPDATE_PARTICLE_SETTINGS', patch });
  }, []);

  const issueParticleCommand = useCallback(
    (command: 'disintegrate' | 'reconstruct' | 'reset') => {
      dispatch({ type: 'ISSUE_PARTICLE_COMMAND', command });
    },
    [],
  );

  const setParticleTelemetry = useCallback((telemetry: ParticleTelemetry) => {
    dispatch({ type: 'SET_PARTICLE_TELEMETRY', telemetry });
  }, []);

  const updateColorGrading = useCallback((patch: Partial<ColorGradingSettings>) => {
    dispatch({ type: 'UPDATE_COLOR_GRADING', patch });
  }, []);

  const updateAuroraSettings = useCallback((patch: Partial<AuroraSettings>) => {
    dispatch({ type: 'UPDATE_AURORA_SETTINGS', patch });
  }, []);

  const triggerAuroraWave = useCallback(() => {
    dispatch({ type: 'TRIGGER_AURORA_WAVE' });
  }, []);

  const setPerfTelemetry = useCallback((telemetry: FramePerformanceTelemetry) => {
    dispatch({ type: 'SET_PERF_TELEMETRY', telemetry });
  }, []);

  const togglePerfTest = useCallback(() => {
    dispatch({ type: 'TOGGLE_PERF_TEST' });
  }, []);

  const setFacialTelemetry = useCallback((telemetry: FacialTelemetry) => {
    dispatch({ type: 'SET_FACIAL_TELEMETRY', telemetry });
  }, []);

  const applyManualEyeCalibration = useCallback(
    (input: ManualEyeCalibrationInput) => {
      const manual = buildManualCalibrationResult(state.activePortraitId, input);
      portraitFaceLandmarker.setManualCalibration(manual);
      dispatch({ type: 'SET_FACE_ANALYSIS', analysis: manual });
    },
    [state.activePortraitId],
  );

  const clearManualEyeCalibration = useCallback(() => {
    portraitFaceLandmarker.clearManualCalibration(state.activePortraitId);
    const cached = portraitFaceLandmarker.getCached(state.activePortraitId);
    dispatch({ type: 'SET_FACE_ANALYSIS', analysis: cached });
  }, [state.activePortraitId]);

  const activateAudio = useCallback(async () => {
    const engine = audioEngineRef.current;
    if (!engine) {
      return 'unsupported' as AudioStatus;
    }
    return engine.activate();
  }, []);

  const toggleMuteAudio = useCallback(async () => {
    const engine = audioEngineRef.current;
    if (!engine) {
      return 'unsupported' as AudioStatus;
    }
    return engine.toggleMute();
  }, []);

  const togglePlayPauseAudio = useCallback(async () => {
    const engine = audioEngineRef.current;
    if (!engine) {
      return 'unsupported' as AudioStatus;
    }
    return engine.togglePlayPause();
  }, []);

  const setAudioVolume = useCallback((volume: number) => {
    const clamped = Math.min(1, Math.max(0, volume));
    audioEngineRef.current?.setVolume(clamped);
    dispatch({ type: 'SET_AUDIO_VOLUME', volume: clamped });
  }, []);

  const toggleReducedMotion = useCallback(() => {
    dispatch({
      type: 'SET_REDUCED_MOTION_OVERRIDE',
      value: !reducedMotion,
    });
  }, [reducedMotion]);

  const registerExtensionHook = useCallback((hook: CanvasExtensionHook) => {
    dispatch({ type: 'REGISTER_HOOK', hook });
  }, []);

  const unregisterExtensionHook = useCallback((hookId: string) => {
    dispatch({ type: 'UNREGISTER_HOOK', hookId });
  }, []);

  const value = useMemo<ExperienceContextValue>(
    () => ({
      state,
      activePortrait,
      activeMemory,
      reducedMotion,
      enterExperience,
      selectPortrait,
      stepPortrait,
      selectMemory,
      nextMemory,
      prevMemory,
      triggerPhase07Handoff,
      exitPhase07Handoff,
      markFinaleCompleted,
      setAssetStatus,
      setRenderMode,
      setCustomAsciiMix,
      setPaletteId,
      setQualityPreset,
      toggleDetailBoost,
      toggleCalibration,
      setGridMetrics,
      updatePureAsciiSettings,
      setPureAsciiMetrics,
      setPureAsciiVerified,
      setFaceAnalysis,
      updateFacialCalibration,
      updateExpressionSettings,
      resetExpressionNeutral,
      updateParticleSettings,
      issueParticleCommand,
      setParticleTelemetry,
      updateColorGrading,
      updateAuroraSettings,
      triggerAuroraWave,
      setPerfTelemetry,
      togglePerfTest,
      setFacialTelemetry,
      applyManualEyeCalibration,
      clearManualEyeCalibration,
      activateAudio,
      togglePlayPauseAudio,
      toggleMuteAudio,
      setAudioVolume,
      soundtrackTitle: SOUNDTRACK_TITLE,
      toggleReducedMotion,
      registerExtensionHook,
      unregisterExtensionHook,
    }),
    [
      state,
      activePortrait,
      activeMemory,
      reducedMotion,
      enterExperience,
      selectPortrait,
      stepPortrait,
      selectMemory,
      nextMemory,
      prevMemory,
      triggerPhase07Handoff,
      exitPhase07Handoff,
      markFinaleCompleted,
      setAssetStatus,
      setRenderMode,
      setCustomAsciiMix,
      setPaletteId,
      setQualityPreset,
      toggleDetailBoost,
      toggleCalibration,
      setGridMetrics,
      updatePureAsciiSettings,
      setPureAsciiMetrics,
      setPureAsciiVerified,
      setFaceAnalysis,
      updateFacialCalibration,
      updateExpressionSettings,
      resetExpressionNeutral,
      updateParticleSettings,
      issueParticleCommand,
      setParticleTelemetry,
      updateColorGrading,
      updateAuroraSettings,
      triggerAuroraWave,
      setPerfTelemetry,
      togglePerfTest,
      setFacialTelemetry,
      applyManualEyeCalibration,
      clearManualEyeCalibration,
      activateAudio,
      togglePlayPauseAudio,
      toggleMuteAudio,
      setAudioVolume,
      toggleReducedMotion,
      registerExtensionHook,
      unregisterExtensionHook,
    ],
  );

  return (
    <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useExperience(): ExperienceContextValue {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error('useExperience must be used inside an ExperienceProvider.');
  }
  return ctx;
}
