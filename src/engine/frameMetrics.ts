import type { AdaptiveQualityLevel, FramePerformanceTelemetry } from '../types/aurora';

const RING_CAPACITY = 120;

/**
 * Measures actual delivered requestAnimationFrame intervals using a pre-allocated
 * ring buffer (zero per-frame heap allocation) for honest 60-120+ FPS telemetry.
 */
export class FrameMetricsTracker {
  private readonly deltas = new Float32Array(RING_CAPACITY);
  private writeIndex = 0;
  private filledCount = 0;
  private lastTimestamp: number | null = null;
  private droppedFrames = 0;

  public recordFrame(timestamp: number): void {
    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestamp;
      return;
    }

    const rawDelta = timestamp - this.lastTimestamp;
    this.lastTimestamp = timestamp;

    if (rawDelta <= 0.5 || rawDelta > 250) {
      return;
    }

    this.deltas[this.writeIndex] = rawDelta;
    this.writeIndex = (this.writeIndex + 1) % RING_CAPACITY;
    if (this.filledCount < RING_CAPACITY) {
      this.filledCount++;
    }

    if (this.filledCount >= 16) {
      const meanMs = this.computeMean();
      const expectedHz = meanMs <= 9.5 ? 120 : meanMs <= 12.8 ? 90 : 60;
      const expectedMs = 1000 / expectedHz;
      if (rawDelta > Math.max(meanMs, expectedMs) * 1.6) {
        this.droppedFrames++;
      }
    }
  }

  public reset(): void {
    this.writeIndex = 0;
    this.filledCount = 0;
    this.lastTimestamp = null;
    this.droppedFrames = 0;
  }

  public getSnapshot(qualityLevel: AdaptiveQualityLevel = 'ultra'): FramePerformanceTelemetry {
    if (this.filledCount === 0) {
      return {
        currentFps: 0,
        averageFps: 0,
        frameTimeMs: 0,
        consistencyPct: 100,
        droppedFrames: 0,
        estimatedRefreshHz: 60,
        qualityLevel,
      };
    }

    const meanMs = this.computeMean();
    let varianceSum = 0;
    for (let i = 0; i < this.filledCount; i++) {
      const diff = this.deltas[i] - meanMs;
      varianceSum += diff * diff;
    }
    const stdDev = Math.sqrt(varianceSum / this.filledCount);
    const consistencyPct = Math.max(
      0,
      Math.min(100, Math.round((1 - stdDev / Math.max(1, meanMs)) * 100)),
    );

    const lastIdx = (this.writeIndex - 1 + RING_CAPACITY) % RING_CAPACITY;
    const latestMs = this.deltas[lastIdx] || meanMs;

    const averageFps = Math.round(1000 / Math.max(1, meanMs));
    const currentFps = Math.round(1000 / Math.max(1, latestMs));
    const estimatedRefreshHz =
      averageFps >= 105 ? 120 : averageFps >= 78 ? 90 : 60;

    return {
      currentFps,
      averageFps,
      frameTimeMs: Math.round(meanMs * 10) / 10,
      consistencyPct,
      droppedFrames: this.droppedFrames,
      estimatedRefreshHz,
      qualityLevel,
    };
  }

  private computeMean(): number {
    let sum = 0;
    for (let i = 0; i < this.filledCount; i++) {
      sum += this.deltas[i];
    }
    return sum / Math.max(1, this.filledCount);
  }
}
