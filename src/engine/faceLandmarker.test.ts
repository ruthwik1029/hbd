import { describe, expect, it, vi } from 'vitest';
import { buildManualCalibrationResult } from './faceGeometry';

vi.mock('@mediapipe/tasks-vision', () => ({
  FilesetResolver: {
    forVisionTasks: vi.fn(async () => ({})),
  },
  FaceLandmarker: {
    createFromOptions: vi.fn(async () => ({
      detect: vi.fn(() => ({
        faceLandmarks: [],
        faceBlendshapes: [],
      })),
      close: vi.fn(),
    })),
  },
}));

import { PortraitFaceLandmarkerService } from './faceLandmarker';

describe('PortraitFaceLandmarkerService', () => {
  it('caches unavailable results gracefully when no face landmarks are detected', async () => {
    const service = new PortraitFaceLandmarkerService();
    const img = new Image();

    const first = await service.analyzePortrait('photo-06', img);
    expect(first.status).toBe('unavailable');
    expect(first.leftEye).toBeNull();

    const cached = service.getCached('photo-06');
    expect(cached).toBe(first);

    service.dispose();
  });

  it('supports manual calibration overrides and clean reset', async () => {
    const service = new PortraitFaceLandmarkerService();
    const manual = buildManualCalibrationResult('photo-05', {
      leftEyeCenter: { x: 0.55, y: 0.42 },
      rightEyeCenter: { x: 0.45, y: 0.42 },
      eyeWidth: 0.04,
      eyeHeight: 0.02,
    });

    service.setManualCalibration(manual);
    expect(service.getCached('photo-05')?.status).toBe('manual');

    service.clearManualCalibration('photo-05');
    expect(service.getCached('photo-05')).toBeNull();

    service.dispose();
  });
});

