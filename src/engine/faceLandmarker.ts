import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';
import type { PortraitId } from '../types/experience';
import type { FaceAnalysisResult, NormalizedPoint2D } from '../types/facial';
import {
  estimateHeadPose,
  extractEyebrowGeometry,
  extractEyeGeometry,
  LEFT_EYEBROW_INDICES,
  LEFT_EYE_CONTOUR_INDICES,
  LEFT_IRIS_CENTER_INDEX,
  LEFT_IRIS_RING_INDICES,
  RIGHT_EYEBROW_INDICES,
  RIGHT_EYE_CONTOUR_INDICES,
  RIGHT_IRIS_CENTER_INDEX,
  RIGHT_IRIS_RING_INDICES,
} from './faceGeometry';

const WASM_BASE_PATH = '/models/mediapipe/wasm';
const MODEL_ASSET_PATH = '/models/mediapipe/face_landmarker.task';

/**
 * Lazy-loaded local MediaPipe Face Landmarker service with a centralized
 * per-portrait analysis cache. Never uses webcam input or external uploads.
 */
export class PortraitFaceLandmarkerService {
  private landmarker: FaceLandmarker | null = null;
  private initPromise: Promise<FaceLandmarker | null> | null = null;
  private readonly cache = new Map<PortraitId, FaceAnalysisResult>();
  private readonly manualOverrides = new Map<PortraitId, FaceAnalysisResult>();

  public getCached(portraitId: PortraitId): FaceAnalysisResult | null {
    return this.manualOverrides.get(portraitId) ?? this.cache.get(portraitId) ?? null;
  }

  public setManualCalibration(result: FaceAnalysisResult): void {
    this.manualOverrides.set(result.portraitId, result);
  }

  public clearManualCalibration(portraitId: PortraitId): void {
    this.manualOverrides.delete(portraitId);
  }

  public async analyzePortrait(
    portraitId: PortraitId,
    image: HTMLImageElement,
  ): Promise<FaceAnalysisResult> {
    const manual = this.manualOverrides.get(portraitId);
    if (manual) {
      return manual;
    }

    const cached = this.cache.get(portraitId);
    if (cached) {
      return cached;
    }

    const landmarker = await this.ensureInitialized();
    if (!landmarker) {
      const unavailable: FaceAnalysisResult = {
        portraitId,
        status: 'unavailable',
        source: 'none',
        confidence: 0,
        leftEye: null,
        rightEye: null,
        leftEyebrow: null,
        rightEyebrow: null,
        headPose: null,
        eyeClosureScore: null,
        landmarkCount: 0,
        diagnosticNote:
          'MediaPipe WASM/WebGL unavailable in this environment; manual calibration available.',
      };
      return unavailable;
    }

    try {
      const detection = landmarker.detect(image);
      const rawLandmarks = detection.faceLandmarks?.[0] as
        | readonly NormalizedPoint2D[]
        | undefined;

      if (!rawLandmarks || rawLandmarks.length < 468) {
        const noFace: FaceAnalysisResult = {
          portraitId,
          status: 'unavailable',
          source: 'mediapipe',
          confidence: 0,
          leftEye: null,
          rightEye: null,
          leftEyebrow: null,
          rightEyebrow: null,
          headPose: null,
          eyeClosureScore: null,
          landmarkCount: rawLandmarks?.length ?? 0,
          diagnosticNote:
            'No reliable facial landmarks detected (obstruction, angle, or filter).',
        };
        this.cache.set(portraitId, noFace);
        return noFace;
      }

      const leftEye = extractEyeGeometry(
        rawLandmarks,
        LEFT_EYE_CONTOUR_INDICES,
        LEFT_IRIS_CENTER_INDEX,
        LEFT_IRIS_RING_INDICES,
      );
      const rightEye = extractEyeGeometry(
        rawLandmarks,
        RIGHT_EYE_CONTOUR_INDICES,
        RIGHT_IRIS_CENTER_INDEX,
        RIGHT_IRIS_RING_INDICES,
      );
      const leftEyebrow = extractEyebrowGeometry(rawLandmarks, LEFT_EYEBROW_INDICES);
      const rightEyebrow = extractEyebrowGeometry(rawLandmarks, RIGHT_EYEBROW_INDICES);
      const headPose = estimateHeadPose(rawLandmarks);

      let leftBlink = 0;
      let rightBlink = 0;
      const categories = detection.faceBlendshapes?.[0]?.categories;
      if (categories) {
        for (const cat of categories) {
          if (cat.categoryName === 'eyeBlinkLeft') leftBlink = cat.score;
          if (cat.categoryName === 'eyeBlinkRight') rightBlink = cat.score;
        }
      }

      const detected: FaceAnalysisResult = {
        portraitId,
        status: leftEye && rightEye ? 'detected' : 'unavailable',
        source: 'mediapipe',
        confidence: leftEye && rightEye ? 0.95 : 0.35,
        leftEye,
        rightEye,
        leftEyebrow,
        rightEyebrow,
        headPose,
        eyeClosureScore: { left: leftBlink, right: rightBlink },
        landmarkCount: rawLandmarks.length,
        diagnosticNote:
          leftEye && rightEye
            ? 'Landmarks calibrated via MediaPipe Face Landmarker'
            : 'Partial face detected; eye contours incomplete',
      };

      this.cache.set(portraitId, detected);
      return detected;
    } catch (err) {
      const errorResult: FaceAnalysisResult = {
        portraitId,
        status: 'error',
        source: 'mediapipe',
        confidence: 0,
        leftEye: null,
        rightEye: null,
        leftEyebrow: null,
        rightEyebrow: null,
        headPose: null,
        eyeClosureScore: null,
        landmarkCount: 0,
        diagnosticNote:
          err instanceof Error ? err.message : 'Landmark detection failed',
      };
      return errorResult;
    }
  }

  public dispose(): void {
    this.landmarker?.close();
    this.landmarker = null;
    this.initPromise = null;
    this.cache.clear();
    this.manualOverrides.clear();
  }

  private async ensureInitialized(): Promise<FaceLandmarker | null> {
    if (this.landmarker) {
      return this.landmarker;
    }
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_BASE_PATH);
        try {
          this.landmarker = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: MODEL_ASSET_PATH,
              delegate: 'GPU',
            },
            runningMode: 'IMAGE',
            numFaces: 1,
            outputFaceBlendshapes: true,
          });
          return this.landmarker;
        } catch {
          this.landmarker = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: MODEL_ASSET_PATH,
              delegate: 'CPU',
            },
            runningMode: 'IMAGE',
            numFaces: 1,
            outputFaceBlendshapes: true,
          });
          return this.landmarker;
        }
      } catch {
        return null;
      }
    })();

    return this.initPromise;
  }
}

export const portraitFaceLandmarker = new PortraitFaceLandmarkerService();

