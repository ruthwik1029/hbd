import { useEffect, useRef, useState } from 'react';
import { PARTICLE_PRESETS } from '../config/particleConfig';
import { AdaptiveQualityController } from '../engine/adaptiveQuality';
import { AnimationLoop } from '../engine/animationLoop';
import { computeGridGeometry, type GridGeometry } from '../engine/asciiEngine';
import { AsciiPortraitAnimator } from '../engine/asciiPortraitAnimator';
import { AsciiProcessor } from '../engine/asciiProcessor';
import { PortraitCanvasRenderer } from '../engine/canvasRenderer';
import { FrameMetricsTracker } from '../engine/frameMetrics';
import {
  createAuroraGlyphPool,
  populateAuroraPoolFromGrid,
  stepAuroraGlyphs,
  type AuroraGlyphPool,
} from '../engine/glyphDisplacement';
import { portraitImageCache } from '../engine/imageCache';
import {
  computePureAsciiGeometry,
  type PureAsciiGrid,
  type PureColorField,
} from '../engine/pureAsciiEngine';
import { useFacialInteraction } from '../hooks/useFacialInteraction';
import { useParticleInteraction } from '../hooks/useParticleInteraction';
import { usePointerTracker } from '../hooks/usePointerTracker';
import { useExperience } from '../state/experienceStore';
import type { AsciiGrid } from '../types/experience';

const LIVE_ASCII_INTERVAL_MS = 65;

export function PortraitStage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<PortraitCanvasRenderer | null>(null);
  const processorRef = useRef<AsciiProcessor | null>(null);
  const pureAnimatorRef = useRef<AsciiPortraitAnimator | null>(null);
  const loopRef = useRef<AnimationLoop | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const staticGridRef = useRef<{ grid: AsciiGrid; geometry: GridGeometry } | null>(null);
  const pureStaticRef = useRef<{
    colorField: PureColorField;
    grid: PureAsciiGrid;
    geometry: GridGeometry;
  } | null>(null);
  const liveAsciiInFlightRef = useRef(false);
  const lastLiveAsciiMsRef = useRef(0);
  const lastPureAsciiMsRef = useRef(0);
  const lastTelemetryMsRef = useRef(0);
  const frameMetricsRef = useRef<FrameMetricsTracker | null>(null);
  const adaptiveQualityRef = useRef<AdaptiveQualityController | null>(null);
  const auroraPoolRef = useRef<AuroraGlyphPool | null>(null);
  const auroraBurstStartMsRef = useRef<number | null>(null);
  const lastAuroraPtrRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  if (!frameMetricsRef.current) frameMetricsRef.current = new FrameMetricsTracker();
  if (!adaptiveQualityRef.current) adaptiveQualityRef.current = new AdaptiveQualityController();
  if (!auroraPoolRef.current) auroraPoolRef.current = createAuroraGlyphPool(900);

  const [viewportEpoch, setViewportEpoch] = useState(0);

  const { pointerRef, handlers: pointerHandlers } = usePointerTracker();

  const {
    activePortrait,
    reducedMotion,
    state: {
      assetStatus,
      assetError,
      renderMode,
      targetAsciiMix,
      paletteId,
      qualityPreset,
      detailBoost,
      pureAsciiSettings,
      calibrationOpen,
      facialCalibration,
      expressionSettings,
      particleSettings,
      particleCommandNonce,
      colorGrading,
      auroraSettings,
      auroraWaveNonce,
      perfTestActive,
      extensionHooks,
    },
    setAssetStatus,
    setGridMetrics,
    setPureAsciiMetrics,
    setPureAsciiVerified,
    setFaceAnalysis,
    setFacialTelemetry,
    setParticleTelemetry,
    setPerfTelemetry,
  } = useExperience();

  const { analyzeImage, stepFrame } = useFacialInteraction(
    activePortrait,
    reducedMotion,
    facialCalibration,
    expressionSettings,
    setFaceAnalysis,
  );

  const {
    poolRef: particlePoolRef,
    syncFromImage: syncParticlesFromImage,
    syncFromPureField: syncParticlesFromPureField,
    triggerDisintegration,
    triggerReconstruction,
    resetParticles,
    stepParticles,
  } = useParticleInteraction(
    particleSettings,
    reducedMotion,
    pureAsciiSettings.paletteId,
  );

  const hasMountedPortraitRef = useRef(false);

  const activePortraitRef = useRef(activePortrait);
  const reducedMotionRef = useRef(reducedMotion);
  const renderModeRef = useRef(renderMode);
  const targetMixRef = useRef(targetAsciiMix);
  const currentMixRef = useRef(targetAsciiMix);
  const paletteRef = useRef(paletteId);
  const detailBoostRef = useRef(detailBoost);
  const pureSettingsRef = useRef(pureAsciiSettings);
  const calibrationOpenRef = useRef(calibrationOpen);
  const facialCalibrationRef = useRef(facialCalibration);
  const expressionSettingsRef = useRef(expressionSettings);
  const particleSettingsRef = useRef(particleSettings);
  const colorGradingRef = useRef(colorGrading);
  const auroraSettingsRef = useRef(auroraSettings);
  const perfTestActiveRef = useRef(perfTestActive);

  useEffect(() => {
    if (auroraWaveNonce > 0) {
      auroraBurstStartMsRef.current =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
    }
  }, [auroraWaveNonce]);

  useEffect(() => {
    if (!particleCommandNonce) return;
    if (particleCommandNonce.type === 'disintegrate') {
      triggerDisintegration();
    } else if (particleCommandNonce.type === 'reconstruct') {
      triggerReconstruction();
    } else {
      resetParticles();
    }
    loopRef.current?.renderOnce();
  }, [
    particleCommandNonce,
    resetParticles,
    triggerDisintegration,
    triggerReconstruction,
  ]);

  useEffect(() => {
    activePortraitRef.current = activePortrait;
  }, [activePortrait]);

  useEffect(() => {
    paletteRef.current = paletteId;
    detailBoostRef.current = detailBoost;
    pureSettingsRef.current = pureAsciiSettings;
    calibrationOpenRef.current = calibrationOpen;
    facialCalibrationRef.current = facialCalibration;
    expressionSettingsRef.current = expressionSettings;
    particleSettingsRef.current = particleSettings;
    colorGradingRef.current = colorGrading;
    auroraSettingsRef.current = auroraSettings;
    perfTestActiveRef.current = perfTestActive;
    rendererRef.current?.setPhotoColorGrading(colorGrading);
  }, [
    paletteId,
    detailBoost,
    pureAsciiSettings,
    calibrationOpen,
    facialCalibration,
    expressionSettings,
    particleSettings,
    colorGrading,
    auroraSettings,
    perfTestActive,
  ]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    loopRef.current?.setReducedMotion(reducedMotion);
    if (reducedMotion) {
      currentMixRef.current = targetMixRef.current;
      loopRef.current?.renderOnce();
    }
  }, [reducedMotion]);

  useEffect(() => {
    renderModeRef.current = renderMode;
    targetMixRef.current = targetAsciiMix;
    if (reducedMotionRef.current) {
      currentMixRef.current = targetAsciiMix;
    }
    loopRef.current?.renderOnce();
  }, [renderMode, targetAsciiMix]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) {
      return;
    }

    const renderer = new PortraitCanvasRenderer(canvas);
    const processor = new AsciiProcessor();
    const pureAnimator = new AsciiPortraitAnimator();
    rendererRef.current = renderer;
    processorRef.current = processor;
    pureAnimatorRef.current = pureAnimator;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      renderer.resize(rect.width || 1280, rect.height || 720, dpr);
      setViewportEpoch((n) => n + 1);
    };

    syncSize();

    const loop = new AnimationLoop(
      ({ timestamp, deltaMs, elapsedMs }) => {
        frameMetricsRef.current?.recordFrame(timestamp);

        const target = targetMixRef.current;
        const current = currentMixRef.current;

        if (reducedMotionRef.current || Math.abs(target - current) < 0.004) {
          currentMixRef.current = target;
        } else {
          const factor = 1 - Math.exp(-deltaMs * 0.009);
          currentMixRef.current = current + (target - current) * factor;
        }

        const facial = stepFrame(deltaMs, pointerRef.current, loadedImageRef.current);
        const isPureMode = renderModeRef.current === 'pure-ascii';

        if (isPureMode && currentMixRef.current >= 0.99) {
          // Pure ASCII final state: update pure-luminance glyph grid without drawing raster photos
          if (
            pureStaticRef.current &&
            facial.hasActiveDeformation &&
            timestamp - lastPureAsciiMsRef.current >= LIVE_ASCII_INTERVAL_MS
          ) {
            lastPureAsciiMsRef.current = timestamp;
            const { colorField, geometry } = pureStaticRef.current;
            const animatedPureGrid = pureAnimator.buildAnimatedGrid(
              colorField,
              geometry.cols,
              geometry.rows,
              pureSettingsRef.current,
              facial.analysis,
              facial.gaze,
              facial.blink,
              facial.eyebrow,
              facialCalibrationRef.current,
              expressionSettingsRef.current.pureAsciiExpressionBoost,
            );
            renderer.setPureAsciiGrid(animatedPureGrid, geometry);
          } else if (!facial.hasActiveDeformation && pureStaticRef.current) {
            renderer.setPureAsciiGrid(
              pureStaticRef.current.grid,
              pureStaticRef.current.geometry,
            );
          }
        } else {
          if (facial.compositedCanvas) {
            renderer.setCompositedSource(
              facial.compositedCanvas,
              facial.compositedCanvas.width,
              facial.compositedCanvas.height,
            );
          } else if (loadedImageRef.current) {
            renderer.setImage(loadedImageRef.current);
          }

          if (
            !isPureMode &&
            currentMixRef.current > 0.02 &&
            staticGridRef.current &&
            facial.hasActiveDeformation &&
            facial.compositedCanvas &&
            !liveAsciiInFlightRef.current &&
            timestamp - lastLiveAsciiMsRef.current >= LIVE_ASCII_INTERVAL_MS
          ) {
            liveAsciiInFlightRef.current = true;
            lastLiveAsciiMsRef.current = timestamp;
            const { geometry } = staticGridRef.current;
            void processor
              .processLiveCanvas(
                facial.compositedCanvas,
                activePortraitRef.current,
                geometry.cols,
                geometry.rows,
                paletteRef.current,
                detailBoostRef.current,
              )
              .then((liveGrid) => {
                renderer.setAsciiGrid(liveGrid, geometry);
              })
              .catch(() => {
                // Keep existing grid on transient error
              })
              .finally(() => {
                liveAsciiInFlightRef.current = false;
              });
          } else if (!facial.hasActiveDeformation && staticGridRef.current) {
            renderer.setAsciiGrid(
              staticGridRef.current.grid,
              staticGridRef.current.geometry,
            );
          }
        }

        const particleStep = stepParticles(deltaMs, elapsedMs, pointerRef.current);
        const presetCfg = PARTICLE_PRESETS[particleSettingsRef.current.preset];
        renderer.setParticlePool(
          particlePoolRef.current,
          presetCfg.baseSize,
          particleSettingsRef.current.sizeScale,
        );

        const auroraPool = auroraPoolRef.current;
        if (auroraPool && auroraPool.count > 0) {
          const prevA = lastAuroraPtrRef.current;
          const aVelX =
            pointerRef.current.active && prevA.active
              ? (pointerRef.current.x - prevA.x) * 0.5
              : 0;
          const aVelY =
            pointerRef.current.active && prevA.active
              ? (pointerRef.current.y - prevA.y) * 0.5
              : 0;
          prevA.x = pointerRef.current.x;
          prevA.y = pointerRef.current.y;
          prevA.active = pointerRef.current.active;

          const burstAgeSec =
            auroraBurstStartMsRef.current !== null
              ? (timestamp - auroraBurstStartMsRef.current) * 0.001
              : perfTestActiveRef.current
                ? (elapsedMs * 0.001) % 2.4
                : null;

          stepAuroraGlyphs(
            auroraPool,
            deltaMs,
            elapsedMs,
            pointerRef.current,
            aVelX,
            aVelY,
            facial.blink,
            auroraSettingsRef.current,
            burstAgeSec,
            reducedMotionRef.current,
          );

          const cellH =
            pureStaticRef.current?.geometry.cellHeight ??
            staticGridRef.current?.geometry.cellHeight ??
            6;
          renderer.setAuroraPool(
            auroraSettingsRef.current.enabled ? auroraPool : null,
            Math.max(4.5, cellH * 1.15),
            colorGradingRef.current.glyphLuminance,
            colorGradingRef.current.glowIntensity,
          );
        }

        const viewport = renderer.getViewport();
        renderer.render({
          timestamp,
          deltaMs,
          elapsedMs,
          width: viewport.width,
          height: viewport.height,
          dpr: viewport.dpr,
          reducedMotion: reducedMotionRef.current,
          portrait: activePortraitRef.current,
          renderMode: renderModeRef.current,
          asciiMix: currentMixRef.current,
          pointer: pointerRef.current,
          faceAnalysis: facial.analysis,
          gaze: facial.gaze,
          blink: facial.blink,
          facialCalibration: facialCalibrationRef.current,
          particleMix: particleStep.particleMix,
        });

        if (timestamp - lastTelemetryMsRef.current > 240) {
          lastTelemetryMsRef.current = timestamp;
          const qualityCtrl = adaptiveQualityRef.current;
          if (frameMetricsRef.current && qualityCtrl) {
            const rawSnap = frameMetricsRef.current.getSnapshot(qualityCtrl.getLevel());
            const budget = qualityCtrl.evaluate(rawSnap);
            renderer.setMaxDpr(budget.dprCap);
            if (calibrationOpenRef.current || perfTestActiveRef.current) {
              setPerfTelemetry({ ...rawSnap, qualityLevel: budget.level });
            }
          }
          if (calibrationOpenRef.current || perfTestActiveRef.current) {
            setFacialTelemetry({
              gaze: facial.gaze,
              blink: facial.blink,
              expressionState: facial.expression.state,
            });
            setParticleTelemetry({
              phase: particleStep.phase,
              activeCount: particlePoolRef.current?.count ?? 0,
              particleMix: particleStep.particleMix,
            });
            setPureAsciiVerified(
              isPureMode && !renderer.getLastFrameUsedRasterDraw(),
            );
          }
        }
      },
      { reducedMotion: reducedMotionRef.current },
    );
    loopRef.current = loop;
    loop.start();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncSize();
        loop.renderOnce();
      });
      resizeObserver.observe(container);
    }

    return () => {
      resizeObserver?.disconnect();
      loop.dispose();
      processor.dispose();
      pureAnimator.dispose();
      renderer.dispose();
      loopRef.current = null;
      processorRef.current = null;
      pureAnimatorRef.current = null;
      rendererRef.current = null;
    };
  }, [
    particlePoolRef,
    pointerRef,
    setFacialTelemetry,
    setParticleTelemetry,
    setPerfTelemetry,
    setPureAsciiVerified,
    stepFrame,
    stepParticles,
  ]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) {
      return;
    }
    const existingIds = new Set(renderer.getHooks().map((h) => h.id));
    const nextIds = new Set(extensionHooks.map((h) => h.id));

    for (const id of existingIds) {
      if (!nextIds.has(id)) {
        renderer.unregisterHook(id);
      }
    }
    for (const hook of extensionHooks) {
      renderer.registerHook(hook);
    }
    loopRef.current?.renderOnce();
  }, [extensionHooks]);

  useEffect(() => {
    let cancelled = false;
    setAssetStatus('loading');
    staticGridRef.current = null;
    pureStaticRef.current = null;

    portraitImageCache
      .load(activePortrait.path)
      .then((img) => {
        if (cancelled) {
          return;
        }
        loadedImageRef.current = img;
        rendererRef.current?.setImage(img);
        setAssetStatus('loaded');
        loopRef.current?.renderOnce();
        void analyzeImage(activePortrait, img);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }
        loadedImageRef.current = null;
        rendererRef.current?.setImage(null);
        rendererRef.current?.setAsciiGrid(null, null);
        rendererRef.current?.setPureAsciiGrid(null, null);
        setAssetStatus('error', `Unable to load portrait: ${activePortrait.filename}`);
        loopRef.current?.renderOnce();
      });

    return () => {
      cancelled = true;
    };
  }, [activePortrait, analyzeImage, setAssetStatus]);

  useEffect(() => {
    const renderer = rendererRef.current;
    const processor = processorRef.current;
    const pureAnimator = pureAnimatorRef.current;
    const image = loadedImageRef.current;

    if (!renderer || !processor || !pureAnimator || !image || assetStatus !== 'loaded') {
      return;
    }

    let cancelled = false;
    const viewport = renderer.getViewport();
    const isMobile = viewport.width < 640;

    // 1. Standard ASCII grid (for ASCII & Hybrid modes)
    const geometry = computeGridGeometry(
      viewport.width,
      viewport.height,
      image.naturalWidth || activePortrait.dimensions.width,
      image.naturalHeight || activePortrait.dimensions.height,
      qualityPreset,
      isMobile,
    );

    const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

    processor
      .processPortrait(
        image,
        activePortrait,
        geometry.cols,
        geometry.rows,
        paletteId,
        detailBoost,
      )
      .then((grid) => {
        if (cancelled) {
          return;
        }
        const elapsed =
          (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startMs;
        const areaKpx = Math.max(1, (geometry.drawWidth * geometry.drawHeight) / 1000);
        const charCount = grid.cols * grid.rows;

        staticGridRef.current = { grid, geometry };
        renderer.setAsciiGrid(grid, geometry);
        setGridMetrics({
          cols: grid.cols,
          rows: grid.rows,
          charCount,
          densityPerKpx: Math.round((charCount / areaKpx) * 10) / 10,
          computeMs: Math.round(elapsed * 10) / 10,
        });
        loopRef.current?.renderOnce();
      })
      .catch(() => {
        // Keep photo fallback if pixel extraction fails in restricted environments
      });

    // 2. Independent PURE ASCII luminance field & glyph grid
    const pureGeometry = computePureAsciiGeometry(
      viewport.width,
      viewport.height,
      image.naturalWidth || activePortrait.dimensions.width,
      image.naturalHeight || activePortrait.dimensions.height,
      pureAsciiSettings.quality,
      isMobile,
    );

    try {
      const pureStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const colorField = pureAnimator.getOrComputeColorField(
        image,
        activePortrait,
        pureGeometry.cols,
        pureGeometry.rows,
        pureAsciiSettings,
        colorGrading,
      );
      const pureGrid = pureAnimator.buildAnimatedGrid(
        colorField,
        pureGeometry.cols,
        pureGeometry.rows,
        pureAsciiSettings,
        null,
        { x: 0, y: 0, targetX: 0, targetY: 0, state: 'IDLE' },
        { openness: 1, isBlinking: false, nextBlinkInMs: 4000 },
        { leftLift: 0, rightLift: 0, curve: 0 },
        facialCalibrationRef.current,
      );
      const pureElapsed =
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) - pureStart;
      const pureAreaKpx = Math.max(
        1,
        (pureGeometry.drawWidth * pureGeometry.drawHeight) / 1000,
      );
      const pureCharCount = pureGrid.cols * pureGrid.rows;

      pureStaticRef.current = { colorField, grid: pureGrid, geometry: pureGeometry };
      renderer.setPureAsciiGrid(pureGrid, pureGeometry);
      setPureAsciiMetrics({
        cols: pureGrid.cols,
        rows: pureGrid.rows,
        charCount: pureCharCount,
        densityPerKpx: Math.round((pureCharCount / pureAreaKpx) * 10) / 10,
        computeMs: Math.round(pureElapsed * 10) / 10,
      });
      setPureAsciiVerified(
        renderModeRef.current === 'pure-ascii' && !renderer.getLastFrameUsedRasterDraw(),
      );

      const animateMemoryTransition = hasMountedPortraitRef.current;
      hasMountedPortraitRef.current = true;
      if (animateMemoryTransition) {
        auroraBurstStartMsRef.current =
          typeof performance !== 'undefined' ? performance.now() : Date.now();
      }
      if (auroraPoolRef.current) {
        const budget = adaptiveQualityRef.current?.getBudget();
        const auroraCount = isMobile
          ? (budget?.auroraMobileCount ?? 480)
          : (budget?.auroraDesktopCount ?? 900);
        populateAuroraPoolFromGrid(
          auroraPoolRef.current,
          pureGrid,
          auroraCount,
          null,
        );
      }
      if (renderModeRef.current === 'pure-ascii') {
        syncParticlesFromPureField(
          colorField.field,
          pureGeometry.cols,
          pureGeometry.rows,
          activePortrait,
          isMobile,
          animateMemoryTransition,
          { r: colorField.r, g: colorField.g, b: colorField.b },
        );
      } else {
        syncParticlesFromImage(
          image,
          activePortrait,
          isMobile,
          animateMemoryTransition,
        );
      }
    } catch {
      renderer.setPureAsciiGrid(null, null);
    }

    return () => {
      cancelled = true;
    };
  }, [
    activePortrait,
    assetStatus,
    colorGrading,
    detailBoost,
    paletteId,
    pureAsciiSettings,
    qualityPreset,
    setGridMetrics,
    setPureAsciiMetrics,
    setPureAsciiVerified,
    syncParticlesFromImage,
    syncParticlesFromPureField,
    viewportEpoch,
  ]);

  return (
    <div
      ref={containerRef}
      {...pointerHandlers}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[var(--her-bg-void)] touch-none"
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Portrait ${activePortrait.code}: ${activePortrait.title}. ${activePortrait.subtitle}.`}
        className="block h-full w-full"
      />

      {renderMode !== 'pure-ascii' && (
        <div
          aria-hidden="true"
          className="her-film-grain pointer-events-none absolute inset-0 opacity-20"
        />
      )}

      {assetStatus === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          className="font-editorial pointer-events-none absolute inset-0 flex items-center justify-center bg-black/55 text-sm italic tracking-[0.12em] text-[var(--her-ink-secondary)]"
        >
          {renderMode === 'pure-ascii'
            ? `Composing glyph matrix ${activePortrait.code}…`
            : `Illuminating memory ${activePortrait.code}…`}
        </div>
      )}

      {assetStatus === 'error' && (
        <div
          role="alert"
          className="font-mono-tech absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/90 p-6 text-center text-xs uppercase tracking-[0.18em] text-[var(--her-ink-ivory)]"
        >
          <span>ASSET LOAD FAILURE</span>
          <span className="text-[var(--her-ink-secondary)]">{assetError}</span>
        </div>
      )}
    </div>
  );
}
