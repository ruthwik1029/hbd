import { useCallback, useEffect, useRef } from 'react';
import { PURE_ASCII_PALETTES } from '../config/pureAscii';
import {
  createParticlePool,
  ParticleTargetCache,
  resolveParticleBudget,
  sampleTargetsFromLuminanceField,
  sampleTargetsFromRgba,
} from '../engine/particleEngine';
import {
  stepParticlePhysics,
  triggerPoolDisintegration,
  type ParticleStepResult,
} from '../engine/particlePhysics';
import { applyTargetsToPool } from '../engine/particleTransitions';
import type { PointerState, PortraitAsset, PureAsciiPaletteId } from '../types/experience';
import type {
  ParticlePhase,
  ParticlePool,
  ParticleSettings,
} from '../types/particle';

/**
 * Coordinates pre-allocated particle buffers, deterministic portrait target
 * sampling, memory-to-memory transformations, and cursor physics without per-frame React state.
 */
export function useParticleInteraction(
  settings: ParticleSettings,
  reducedMotion: boolean,
  purePaletteId: PureAsciiPaletteId,
) {
  const poolRef = useRef<ParticlePool | null>(null);
  const cacheRef = useRef<ParticleTargetCache | null>(null);
  const phaseRef = useRef<ParticlePhase>('IDLE');
  const settingsRef = useRef(settings);
  const reducedMotionRef = useRef(reducedMotion);
  const adaptiveScaleRef = useRef(1);
  const slowFramesRef = useRef(0);
  const lastPointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);

  if (!poolRef.current) poolRef.current = createParticlePool(5000);
  if (!cacheRef.current) cacheRef.current = new ParticleTargetCache();

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    if (reducedMotion && poolRef.current) {
      phaseRef.current = 'IDLE';
      for (let i = 0; i < poolRef.current.count; i++) {
        poolRef.current.x[i] = poolRef.current.targetX[i];
        poolRef.current.y[i] = poolRef.current.targetY[i];
        poolRef.current.vx[i] = 0;
        poolRef.current.vy[i] = 0;
      }
    }
  }, [reducedMotion]);

  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      cache?.clear();
      scratchCanvasRef.current = null;
    };
  }, []);

  const syncFromPureField = useCallback(
    (
      field: Float32Array,
      cols: number,
      rows: number,
      portrait: PortraitAsset,
      isMobile: boolean,
      animateMemoryTransition: boolean,
      rgb?: { readonly r: Uint8Array; readonly g: Uint8Array; readonly b: Uint8Array },
    ) => {
      const pool = poolRef.current;
      const cache = cacheRef.current;
      if (!pool || !cache) return;

      const budget = resolveParticleBudget(
        settingsRef.current,
        isMobile,
        adaptiveScaleRef.current,
      );
      if (budget <= 0) {
        pool.count = 0;
        return;
      }

      const ramp = PURE_ASCII_PALETTES[purePaletteId].ramp;
      const key = `${portrait.id}:pure:${budget}:${purePaletteId}`;
      let targets = cache.get(key);
      if (!targets) {
        targets = sampleTargetsFromLuminanceField(
          field,
          cols,
          rows,
          budget,
          portrait.id,
          ramp,
          rgb,
        );
        cache.set(key, targets);
      }

      const shouldMorph =
        animateMemoryTransition &&
        pool.count > 0 &&
        !reducedMotionRef.current &&
        settingsRef.current.enabled;

      applyTargetsToPool(pool, targets, shouldMorph);
      if (shouldMorph) {
        phaseRef.current = 'TRANSFORMING';
      }
    },
    [purePaletteId],
  );

  const syncFromImage = useCallback(
    (
      image: HTMLImageElement,
      portrait: PortraitAsset,
      isMobile: boolean,
      animateMemoryTransition: boolean,
    ) => {
      const pool = poolRef.current;
      const cache = cacheRef.current;
      if (!pool || !cache || typeof document === 'undefined') return;

      const budget = resolveParticleBudget(
        settingsRef.current,
        isMobile,
        adaptiveScaleRef.current,
      );
      if (budget <= 0) {
        pool.count = 0;
        return;
      }

      const ramp = PURE_ASCII_PALETTES[purePaletteId].ramp;
      const key = `${portrait.id}:img:${budget}:${purePaletteId}`;
      let targets = cache.get(key);

      if (!targets) {
        const sampleW = 160;
        const sampleH = 90;
        if (!scratchCanvasRef.current) {
          scratchCanvasRef.current = document.createElement('canvas');
        }
        const scratch = scratchCanvasRef.current;
        scratch.width = sampleW;
        scratch.height = sampleH;
        const ctx = scratch.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.clearRect(0, 0, sampleW, sampleH);
        ctx.drawImage(image, 0, 0, sampleW, sampleH);
        const rgba = ctx.getImageData(0, 0, sampleW, sampleH).data;

        targets = sampleTargetsFromRgba(
          rgba,
          sampleW,
          sampleH,
          budget,
          portrait.id,
          ramp,
        );
        cache.set(key, targets);
      }

      const shouldMorph =
        animateMemoryTransition &&
        pool.count > 0 &&
        !reducedMotionRef.current &&
        settingsRef.current.enabled;

      applyTargetsToPool(pool, targets, shouldMorph);
      if (shouldMorph) {
        phaseRef.current = 'TRANSFORMING';
      }
    },
    [purePaletteId],
  );

  const triggerDisintegration = useCallback(() => {
    const pool = poolRef.current;
    if (!pool || reducedMotionRef.current || !settingsRef.current.enabled) return;
    triggerPoolDisintegration(pool, settingsRef.current.disintegrationStrength);
    phaseRef.current = 'DISINTEGRATING';
  }, []);

  const triggerReconstruction = useCallback(() => {
    if (reducedMotionRef.current || !settingsRef.current.enabled) return;
    phaseRef.current = 'RECONSTRUCTING';
  }, []);

  const resetParticles = useCallback(() => {
    const pool = poolRef.current;
    if (!pool) return;
    phaseRef.current = 'IDLE';
    for (let i = 0; i < pool.count; i++) {
      pool.x[i] = pool.targetX[i];
      pool.y[i] = pool.targetY[i];
      pool.vx[i] = 0;
      pool.vy[i] = 0;
    }
  }, []);

  const stepParticles = useCallback(
    (
      deltaMs: number,
      elapsedMs: number,
      pointer: PointerState,
    ): ParticleStepResult => {
      const pool = poolRef.current!;

      // Adaptive performance guard for slower devices
      if (deltaMs > 36) {
        slowFramesRef.current++;
        if (slowFramesRef.current > 24 && adaptiveScaleRef.current > 0.55) {
          adaptiveScaleRef.current = Math.max(0.55, adaptiveScaleRef.current - 0.15);
          slowFramesRef.current = 0;
        }
      } else {
        slowFramesRef.current = Math.max(0, slowFramesRef.current - 1);
      }

      const prevPtr = lastPointerRef.current;
      const ptrVelX =
        pointer.active && prevPtr.active ? (pointer.x - prevPtr.x) * 0.5 : 0;
      const ptrVelY =
        pointer.active && prevPtr.active ? (pointer.y - prevPtr.y) * 0.5 : 0;
      lastPointerRef.current = { x: pointer.x, y: pointer.y, active: pointer.active };

      const result = stepParticlePhysics(
        pool,
        phaseRef.current,
        deltaMs,
        elapsedMs,
        pointer,
        ptrVelX,
        ptrVelY,
        settingsRef.current,
        reducedMotionRef.current,
      );
      phaseRef.current = result.phase;
      return result;
    },
    [],
  );

  return {
    poolRef,
    phaseRef,
    syncFromImage,
    syncFromPureField,
    triggerDisintegration,
    triggerReconstruction,
    resetParticles,
    stepParticles,
  };
}

