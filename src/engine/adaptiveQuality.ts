import type { AdaptiveQualityLevel, FramePerformanceTelemetry } from '../types/aurora';

export interface AdaptiveQualityBudget {
  readonly level: AdaptiveQualityLevel;
  readonly dprCap: number;
  readonly auroraDesktopCount: number;
  readonly auroraMobileCount: number;
  readonly particleDensityScale: number;
}

const QUALITY_BUDGETS: Record<AdaptiveQualityLevel, AdaptiveQualityBudget> = {
  ultra: {
    level: 'ultra',
    dprCap: 2.0,
    auroraDesktopCount: 900,
    auroraMobileCount: 480,
    particleDensityScale: 1.0,
  },
  high: {
    level: 'high',
    dprCap: 1.5,
    auroraDesktopCount: 620,
    auroraMobileCount: 340,
    particleDensityScale: 0.72,
  },
  balanced: {
    level: 'balanced',
    dprCap: 1.25,
    auroraDesktopCount: 380,
    auroraMobileCount: 220,
    particleDensityScale: 0.48,
  },
};

/**
 * Monitors measured frame delivery and adjusts secondary effect budgets
 * (DPR cap, aurora glyph count, particle density) while preserving portrait
 * clarity and natural colour.
 */
export class AdaptiveQualityController {
  private level: AdaptiveQualityLevel = 'ultra';
  private lowPerfStreak = 0;
  private highPerfStreak = 0;

  public getLevel(): AdaptiveQualityLevel {
    return this.level;
  }

  public getBudget(): AdaptiveQualityBudget {
    return QUALITY_BUDGETS[this.level];
  }

  public evaluate(telemetry: FramePerformanceTelemetry): AdaptiveQualityBudget {
    if (telemetry.averageFps <= 0 || telemetry.frameTimeMs <= 0) {
      return this.getBudget();
    }

    const targetFps = Math.max(60, telemetry.estimatedRefreshHz);
    const targetFrameMs = 1000 / targetFps;
    const isUnderperforming =
      telemetry.averageFps < targetFps * 0.78 ||
      telemetry.frameTimeMs > targetFrameMs * 1.32;
    const isHealthy =
      telemetry.averageFps >= targetFps * 0.94 &&
      telemetry.frameTimeMs <= targetFrameMs * 1.12;

    if (isUnderperforming) {
      this.lowPerfStreak++;
      this.highPerfStreak = 0;
      if (this.lowPerfStreak >= 3) {
        this.lowPerfStreak = 0;
        if (this.level === 'ultra') this.level = 'high';
        else if (this.level === 'high') this.level = 'balanced';
      }
    } else if (isHealthy) {
      this.highPerfStreak++;
      this.lowPerfStreak = 0;
      if (this.highPerfStreak >= 8) {
        this.highPerfStreak = 0;
        if (this.level === 'balanced') this.level = 'high';
        else if (this.level === 'high') this.level = 'ultra';
      }
    } else {
      this.lowPerfStreak = 0;
      this.highPerfStreak = 0;
    }

    return this.getBudget();
  }

  public reset(): void {
    this.level = 'ultra';
    this.lowPerfStreak = 0;
    this.highPerfStreak = 0;
  }
}

