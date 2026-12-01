import { useCallback, useEffect, useRef } from 'react';
import { BlinkController } from '../engine/blinkController';
import { ExpressionController } from '../engine/expressionController';
import { EyebrowController } from '../engine/eyebrowController';
import { portraitFaceLandmarker } from '../engine/faceLandmarker';
import { FacialCompositor } from '../engine/facialCompositor';
import { GazeController } from '../engine/gazeController';
import type { PointerState, PortraitAsset } from '../types/experience';
import type {
  BlinkState,
  ExpressionOutput,
  ExpressionSettings,
  EyebrowState,
  FaceAnalysisResult,
  FacialCalibrationSettings,
  GazeState,
} from '../types/facial';

export interface FacialFrameOutput {
  readonly gaze: GazeState;
  readonly blink: BlinkState;
  readonly eyebrow: EyebrowState;
  readonly expression: ExpressionOutput;
  readonly analysis: FaceAnalysisResult | null;
  readonly compositedCanvas: HTMLCanvasElement | null;
  readonly hasActiveDeformation: boolean;
}

/**
 * Coordinates lazy facial landmark analysis, expression state, gaze, blinking,
 * eyebrow micro-reactions, and localized canvas compositing without per-frame React state updates.
 */
export function useFacialInteraction(
  activePortrait: PortraitAsset,
  reducedMotion: boolean,
  calibration: FacialCalibrationSettings,
  expressionSettings: ExpressionSettings,
  onAnalysisReady: (result: FaceAnalysisResult) => void,
) {
  const gazeRef = useRef<GazeController | null>(null);
  const blinkRef = useRef<BlinkController | null>(null);
  const browRef = useRef<EyebrowController | null>(null);
  const exprRef = useRef<ExpressionController | null>(null);
  const compositorRef = useRef<FacialCompositor | null>(null);
  const analysisRef = useRef<FaceAnalysisResult | null>(null);
  const calibrationRef = useRef(calibration);
  const expressionSettingsRef = useRef(expressionSettings);

  if (!gazeRef.current) gazeRef.current = new GazeController();
  if (!blinkRef.current) blinkRef.current = new BlinkController();
  if (!browRef.current) browRef.current = new EyebrowController();
  if (!exprRef.current) exprRef.current = new ExpressionController();
  if (!compositorRef.current) compositorRef.current = new FacialCompositor();

  useEffect(() => {
    calibrationRef.current = calibration;
    gazeRef.current?.setEnabled(calibration.gazeEnabled);
    gazeRef.current?.setSensitivity(calibration.sensitivity);
    blinkRef.current?.setEnabled(calibration.blinkEnabled);
    browRef.current?.setEnabled(calibration.eyebrowEnabled);
  }, [calibration]);

  useEffect(() => {
    expressionSettingsRef.current = expressionSettings;
  }, [expressionSettings]);

  useEffect(() => {
    gazeRef.current?.setReducedMotion(reducedMotion);
    blinkRef.current?.setReducedMotion(reducedMotion);
    browRef.current?.setReducedMotion(reducedMotion);
    exprRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    gazeRef.current?.reset();
    blinkRef.current?.reset();
    browRef.current?.reset();
    exprRef.current?.reset();
    analysisRef.current = portraitFaceLandmarker.getCached(activePortrait.id);
    if (analysisRef.current) {
      onAnalysisReady(analysisRef.current);
    }
  }, [activePortrait.id, onAnalysisReady]);

  useEffect(() => {
    const gaze = gazeRef.current;
    const blink = blinkRef.current;
    const brow = browRef.current;
    const expr = exprRef.current;
    const compositor = compositorRef.current;
    return () => {
      gaze?.reset();
      blink?.reset();
      brow?.reset();
      expr?.reset();
      compositor?.dispose();
    };
  }, []);

  const analyzeImage = useCallback(
    async (portrait: PortraitAsset, image: HTMLImageElement) => {
      const result = await portraitFaceLandmarker.analyzePortrait(portrait.id, image);
      analysisRef.current = result;
      onAnalysisReady(result);
      return result;
    },
    [onAnalysisReady],
  );

  const stepFrame = useCallback(
    (
      deltaMs: number,
      pointer: PointerState,
      image: HTMLImageElement | null,
    ): FacialFrameOutput => {
      const gazeCtrl = gazeRef.current!;
      const blinkCtrl = blinkRef.current!;
      const browCtrl = browRef.current!;
      const exprCtrl = exprRef.current!;
      const compositor = compositorRef.current!;
      const settings = calibrationRef.current;
      const exprSettings = expressionSettingsRef.current;
      const analysis = analysisRef.current;

      const hasEyes = Boolean(analysis?.leftEye && analysis?.rightEye);

      const expression = exprCtrl.update(deltaMs, pointer, exprSettings, hasEyes);
      const rawBlink = hasEyes
        ? blinkCtrl.update(deltaMs)
        : { openness: 1, isBlinking: false, nextBlinkInMs: 4000 };
      const blink: BlinkState = {
        ...rawBlink,
        openness: Math.min(1, Math.max(0, rawBlink.openness * expression.apertureFactor)),
      };

      const rawGaze = gazeCtrl.update(deltaMs, pointer, analysis, rawBlink.isBlinking);
      const gaze: GazeState = {
        ...rawGaze,
        x: Math.min(1, Math.max(-1, rawGaze.x + expression.gazeOffsetX)),
        y: Math.min(1, Math.max(-1, rawGaze.y + expression.gazeOffsetY)),
      };

      const eyebrow = hasEyes
        ? browCtrl.update(deltaMs, gaze, expression)
        : { leftLift: 0, rightLift: 0, curve: 0 };

      const hasActiveDeformation =
        hasEyes &&
        ((settings.gazeEnabled &&
          (Math.abs(gaze.x) > 0.015 || Math.abs(gaze.y) > 0.015)) ||
          (settings.blinkEnabled && blink.openness < 0.985) ||
          (settings.eyebrowEnabled &&
            (Math.abs(eyebrow.leftLift) > 0.0002 ||
              Math.abs(eyebrow.rightLift) > 0.0002 ||
              Math.abs(eyebrow.curve) > 0.0002)));

      const compositedCanvas =
        image && hasEyes && hasActiveDeformation
          ? compositor.compose(image, analysis, gaze, blink, eyebrow, settings)
          : null;

      return {
        gaze,
        blink,
        eyebrow,
        expression,
        analysis,
        compositedCanvas,
        hasActiveDeformation,
      };
    },
    [],
  );

  return {
    analyzeImage,
    stepFrame,
    analysisRef,
  };
}
