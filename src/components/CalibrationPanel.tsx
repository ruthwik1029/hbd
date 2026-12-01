import { ASCII_PALETTES, ASCII_QUALITY_PRESETS, RENDER_MODES } from '../config/ascii';
import { PARTICLE_PRESETS } from '../config/particleConfig';
import { PURE_ASCII_PALETTES, PURE_ASCII_QUALITY_PRESETS } from '../config/pureAscii';
import { useExperience } from '../state/experienceStore';
import type {
  AsciiPaletteId,
  AsciiQualityPreset,
  PureAsciiPaletteId,
} from '../types/experience';
import type { ExpressionId } from '../types/facial';
import type { ParticlePresetId } from '../types/particle';

const EXPRESSION_OPTIONS: readonly { id: ExpressionId; label: string }[] = [
  { id: 'NEUTRAL', label: 'Neutral' },
  { id: 'SOFT_SMILE', label: 'Soft Smile' },
  { id: 'CURIOUS', label: 'Curious' },
  { id: 'PLAYFUL', label: 'Playful' },
  { id: 'GENTLE_SURPRISE', label: 'Surprise' },
  { id: 'RELAXED', label: 'Relaxed' },
];

export function CalibrationPanel() {
  const {
    state: {
      calibrationOpen,
      renderMode,
      targetAsciiMix,
      paletteId,
      qualityPreset,
      detailBoost,
      gridMetrics,
      pureAsciiSettings,
      pureAsciiMetrics,
      pureAsciiVerified,
      faceAnalysis,
      facialCalibration,
      expressionSettings,
      particleSettings,
      particleTelemetry,
      colorGrading,
      auroraSettings,
      perfTelemetry,
      perfTestActive,
      facialTelemetry,
    },
    setRenderMode,
    setCustomAsciiMix,
    setPaletteId,
    setQualityPreset,
    toggleDetailBoost,
    updatePureAsciiSettings,
    updateFacialCalibration,
    updateExpressionSettings,
    resetExpressionNeutral,
    updateParticleSettings,
    issueParticleCommand,
    updateColorGrading,
    updateAuroraSettings,
    triggerAuroraWave,
    togglePerfTest,
    applyManualEyeCalibration,
    clearManualEyeCalibration,
    toggleCalibration,
  } = useExperience();

  if (!calibrationOpen) {
    return null;
  }

  return (
    <aside
      aria-label="Developer calibration and comparison"
      className="font-mono-tech pointer-events-auto absolute top-14 right-4 z-30 max-h-[calc(100dvh-9rem)] w-[calc(100vw-2rem)] max-w-xs overflow-y-auto border border-[var(--her-border-muted)] bg-[#080808]/95 p-4 text-[11px] text-[var(--her-ink-ivory)] shadow-2xl backdrop-blur-md sm:top-16 sm:right-8"
    >
      <div className="mb-3 flex items-center justify-between border-b border-[var(--her-border-muted)] pb-2">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
          Calibration
        </span>
        <button
          type="button"
          onClick={toggleCalibration}
          aria-label="Close calibration panel"
          className="cursor-pointer text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
        >
          Close
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.18em] text-[var(--her-ink-secondary)]">
            Comparison Mode
          </p>
          <div className="grid grid-cols-2 gap-1">
            {RENDER_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setRenderMode(mode.id)}
                aria-pressed={renderMode === mode.id}
                className={`cursor-pointer border py-1 text-[10px] uppercase tracking-[0.12em] transition-colors ${
                  renderMode === mode.id
                    ? 'border-[var(--her-accent-champagne)] bg-[var(--her-accent-champagne)]/15 text-[var(--her-ink-ivory)]'
                    : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {renderMode !== 'pure-ascii' && (
          <>
            <div>
              <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[var(--her-ink-secondary)]">
                <label htmlFor="ascii-mix-slider">ASCII Blend</label>
                <span>{Math.round(targetAsciiMix * 100)}%</span>
              </div>
              <input
                id="ascii-mix-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(targetAsciiMix * 100)}
                onChange={(e) => setCustomAsciiMix(Number(e.target.value) / 100)}
                className="w-full accent-[#D8C7A8]"
              />
            </div>

            <div>
              <p className="mb-1.5 text-[10px] uppercase tracking-[0.18em] text-[var(--her-ink-secondary)]">
                Character Palette
              </p>
              <div className="grid grid-cols-3 gap-1">
                {(Object.keys(ASCII_PALETTES) as AsciiPaletteId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPaletteId(id)}
                    aria-pressed={paletteId === id}
                    className={`cursor-pointer border py-1 text-[10px] uppercase tracking-[0.12em] transition-colors ${
                      paletteId === id
                        ? 'border-[var(--her-ink-ivory)] text-[var(--her-ink-ivory)]'
                        : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]'
                    }`}
                  >
                    {ASCII_PALETTES[id].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[10px] uppercase tracking-[0.18em] text-[var(--her-ink-secondary)]">
                Sampling Quality
              </p>
              <div className="grid grid-cols-3 gap-1">
                {(Object.keys(ASCII_QUALITY_PRESETS) as AsciiQualityPreset[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setQualityPreset(id)}
                    aria-pressed={qualityPreset === id}
                    className={`cursor-pointer border py-1 text-[10px] uppercase tracking-[0.12em] transition-colors ${
                      qualityPreset === id
                        ? 'border-[var(--her-ink-ivory)] text-[var(--her-ink-ivory)]'
                        : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]'
                    }`}
                  >
                    {ASCII_QUALITY_PRESETS[id].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)]">
                Facial Detail Boost
              </span>
              <button
                type="button"
                onClick={toggleDetailBoost}
                aria-pressed={detailBoost}
                className={`cursor-pointer border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  detailBoost
                    ? 'border-[var(--her-accent-champagne)] text-[var(--her-accent-champagne)]'
                    : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
                }`}
              >
                {detailBoost ? 'On' : 'Off'}
              </button>
            </div>

            {gridMetrics && (
              <div className="space-y-1 border-t border-[var(--her-border-muted)] pt-2 text-[10px] text-[var(--her-ink-secondary)]">
                <div className="flex justify-between">
                  <span>Resolution</span>
                  <span>
                    {gridMetrics.cols}×{gridMetrics.rows} ({gridMetrics.charCount.toLocaleString()})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Density</span>
                  <span>{gridMetrics.densityPerKpx} chars / 1k px²</span>
                </div>
                <div className="flex justify-between">
                  <span>Sample Time</span>
                  <span>{gridMetrics.computeMs} ms</span>
                </div>
              </div>
            )}
          </>
        )}

        <div className="space-y-2 border-t border-[var(--her-border-muted)] pt-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
              Pure ASCII
            </p>
            <span
              aria-label="Pure ASCII output verification"
              className={`border px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] ${
                renderMode === 'pure-ascii' && pureAsciiVerified
                  ? 'border-[var(--her-accent-champagne)] text-[var(--her-accent-champagne)]'
                  : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
              }`}
            >
              {renderMode === 'pure-ascii' && pureAsciiVerified
                ? 'TEXT-ONLY · 0 RASTER'
                : 'STANDBY'}
            </span>
          </div>

          <div>
            <p className="mb-1 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)]">
              Pure Palette
            </p>
            <div className="grid grid-cols-3 gap-1">
              {(Object.keys(PURE_ASCII_PALETTES) as PureAsciiPaletteId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => updatePureAsciiSettings({ paletteId: id })}
                  aria-pressed={pureAsciiSettings.paletteId === id}
                  className={`cursor-pointer border py-1 text-[10px] uppercase tracking-[0.1em] transition-colors ${
                    pureAsciiSettings.paletteId === id
                      ? 'border-[var(--her-ink-ivory)] text-[var(--her-ink-ivory)]'
                      : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
                  }`}
                >
                  {PURE_ASCII_PALETTES[id].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1 text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)]">
              Pure Quality
            </p>
            <div className="grid grid-cols-3 gap-1">
              {(Object.keys(PURE_ASCII_QUALITY_PRESETS) as AsciiQualityPreset[]).map(
                (id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => updatePureAsciiSettings({ quality: id })}
                    aria-pressed={pureAsciiSettings.quality === id}
                    className={`cursor-pointer border py-1 text-[10px] uppercase tracking-[0.1em] transition-colors ${
                      pureAsciiSettings.quality === id
                        ? 'border-[var(--her-ink-ivory)] text-[var(--her-ink-ivory)]'
                        : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
                    }`}
                  >
                    {PURE_ASCII_QUALITY_PRESETS[id].label}
                  </button>
                ),
              )}
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              <label htmlFor="pure-contrast-slider">Contrast</label>
              <span>{pureAsciiSettings.contrast.toFixed(2)}×</span>
            </div>
            <input
              id="pure-contrast-slider"
              type="range"
              min={70}
              max={150}
              value={Math.round(pureAsciiSettings.contrast * 100)}
              onChange={(e) =>
                updatePureAsciiSettings({ contrast: Number(e.target.value) / 100 })
              }
              className="w-full accent-[#D8C7A8]"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              <label htmlFor="pure-gamma-slider">Gamma</label>
              <span>{pureAsciiSettings.gamma.toFixed(2)}</span>
            </div>
            <input
              id="pure-gamma-slider"
              type="range"
              min={70}
              max={130}
              value={Math.round(pureAsciiSettings.gamma * 100)}
              onChange={(e) =>
                updatePureAsciiSettings({ gamma: Number(e.target.value) / 100 })
              }
              className="w-full accent-[#D8C7A8]"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              Bayer Dithering
            </span>
            <button
              type="button"
              onClick={() =>
                updatePureAsciiSettings({ dither: !pureAsciiSettings.dither })
              }
              aria-pressed={pureAsciiSettings.dither}
              className={`cursor-pointer border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${
                pureAsciiSettings.dither
                  ? 'border-[var(--her-accent-champagne)] text-[var(--her-accent-champagne)]'
                  : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
              }`}
            >
              {pureAsciiSettings.dither ? 'On' : 'Off'}
            </button>
          </div>

          {pureAsciiMetrics && (
            <div className="space-y-1 pt-1 text-[10px] text-[var(--her-ink-secondary)]">
              <div className="flex justify-between">
                <span>Grid</span>
                <span>
                  {pureAsciiMetrics.cols}×{pureAsciiMetrics.rows} (
                  {pureAsciiMetrics.charCount.toLocaleString()})
                </span>
              </div>
              <div className="flex justify-between">
                <span>Density</span>
                <span>{pureAsciiMetrics.densityPerKpx} chars / 1k px²</span>
              </div>
              <div className="flex justify-between">
                <span>Compute</span>
                <span>{pureAsciiMetrics.computeMs} ms</span>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2 border-t border-[var(--her-border-muted)] pt-3">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
            Facial // Landmarks
          </p>

          <div className="space-y-1 text-[10px] text-[var(--her-ink-secondary)]">
            <div className="flex justify-between">
              <span>Status</span>
              <span className="uppercase text-[var(--her-ink-ivory)]">
                {faceAnalysis?.status ?? 'pending'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Confidence</span>
              <span>
                {faceAnalysis ? `${Math.round(faceAnalysis.confidence * 100)}%` : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Eyes (L / R)</span>
              <span>
                {faceAnalysis?.leftEye ? 'OK' : '—'} / {faceAnalysis?.rightEye ? 'OK' : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Brows (L / R)</span>
              <span>
                {faceAnalysis?.leftEyebrow ? 'OK' : '—'} /{' '}
                {faceAnalysis?.rightEyebrow ? 'OK' : '—'}
              </span>
            </div>
            {facialTelemetry && (
              <>
                <div className="flex justify-between">
                  <span>Interaction</span>
                  <span className="text-[var(--her-ink-ivory)]">
                    {facialTelemetry.gaze.state}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Gaze Vector</span>
                  <span>
                    ({facialTelemetry.gaze.x.toFixed(2)}, {facialTelemetry.gaze.y.toFixed(2)})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Blink Openness</span>
                  <span>{Math.round(facialTelemetry.blink.openness * 100)}%</span>
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1 pt-1">
            {(
              [
                ['showLandmarksOverlay', 'Landmarks'],
                ['showEyeRegionOverlay', 'Eye Regions'],
                ['gazeEnabled', 'Gaze'],
                ['blinkEnabled', 'Blinking'],
                ['eyebrowEnabled', 'Eyebrows'],
              ] as const
            ).map(([key, label]) => {
              const active = facialCalibration[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateFacialCalibration({ [key]: !active })}
                  aria-pressed={active}
                  className={`cursor-pointer border px-2 py-1 text-[10px] uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? 'border-[var(--her-accent-champagne)] text-[var(--her-ink-ivory)]'
                      : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)]">
              <label htmlFor="gaze-sensitivity-slider">Sensitivity</label>
              <span>{facialCalibration.sensitivity.toFixed(2)}×</span>
            </div>
            <input
              id="gaze-sensitivity-slider"
              type="range"
              min={40}
              max={160}
              value={Math.round(facialCalibration.sensitivity * 100)}
              onChange={(e) =>
                updateFacialCalibration({ sensitivity: Number(e.target.value) / 100 })
              }
              className="w-full accent-[#D8C7A8]"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.16em] text-[var(--her-ink-secondary)]">
              <label htmlFor="gaze-maxdisp-slider">Max Displacement</label>
              <span>{Math.round(facialCalibration.maxDisplacement * 100)}%</span>
            </div>
            <input
              id="gaze-maxdisp-slider"
              type="range"
              min={20}
              max={100}
              value={Math.round(facialCalibration.maxDisplacement * 100)}
              onChange={(e) =>
                updateFacialCalibration({ maxDisplacement: Number(e.target.value) / 100 })
              }
              className="w-full accent-[#D8C7A8]"
            />
          </div>

          <div className="flex gap-1 pt-1">
            <button
              type="button"
              onClick={() =>
                applyManualEyeCalibration({
                  leftEyeCenter: { x: 0.545, y: 0.42 },
                  rightEyeCenter: { x: 0.455, y: 0.42 },
                  eyeWidth: 0.042,
                  eyeHeight: 0.022,
                })
              }
              className="flex-1 cursor-pointer border border-[var(--her-border-muted)] py-1 text-[10px] uppercase tracking-[0.12em] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
            >
              Manual Fallback
            </button>
            {faceAnalysis?.source === 'manual-calibration' && (
              <button
                type="button"
                onClick={clearManualEyeCalibration}
                className="cursor-pointer border border-[var(--her-border-muted)] px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2 border-t border-[var(--her-border-muted)] pt-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
              Expressions
            </p>
            <span className="text-[9px] uppercase text-[var(--her-ink-secondary)]">
              {facialTelemetry?.expressionState ?? expressionSettings.activeExpression}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              Auto Expressions
            </span>
            <button
              type="button"
              onClick={() =>
                updateExpressionSettings({
                  autoExpressions: !expressionSettings.autoExpressions,
                })
              }
              aria-pressed={expressionSettings.autoExpressions}
              className={`cursor-pointer border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${
                expressionSettings.autoExpressions
                  ? 'border-[var(--her-accent-champagne)] text-[var(--her-accent-champagne)]'
                  : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
              }`}
            >
              {expressionSettings.autoExpressions ? 'On' : 'Manual'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1">
            {EXPRESSION_OPTIONS.map((opt) => {
              const selected = expressionSettings.activeExpression === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    updateExpressionSettings({
                      activeExpression: opt.id,
                      autoExpressions: false,
                    })
                  }
                  aria-pressed={selected}
                  className={`cursor-pointer border py-1 text-[10px] uppercase tracking-[0.1em] transition-colors ${
                    selected
                      ? 'border-[var(--her-ink-ivory)] text-[var(--her-ink-ivory)]'
                      : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              <label htmlFor="expr-intensity-slider">Intensity</label>
              <span>{Math.round(expressionSettings.intensity * 100)}%</span>
            </div>
            <input
              id="expr-intensity-slider"
              type="range"
              min={20}
              max={150}
              value={Math.round(expressionSettings.intensity * 100)}
              onChange={(e) =>
                updateExpressionSettings({ intensity: Number(e.target.value) / 100 })
              }
              className="w-full accent-[#D8C7A8]"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              <label htmlFor="expr-speed-slider">Transition Speed</label>
              <span>{expressionSettings.transitionSpeed.toFixed(1)}×</span>
            </div>
            <input
              id="expr-speed-slider"
              type="range"
              min={40}
              max={200}
              value={Math.round(expressionSettings.transitionSpeed * 100)}
              onChange={(e) =>
                updateExpressionSettings({ transitionSpeed: Number(e.target.value) / 100 })
              }
              className="w-full accent-[#D8C7A8]"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              <label htmlFor="expr-browsens-slider">Brow Sensitivity</label>
              <span>{expressionSettings.eyebrowSensitivity.toFixed(2)}×</span>
            </div>
            <input
              id="expr-browsens-slider"
              type="range"
              min={30}
              max={160}
              value={Math.round(expressionSettings.eyebrowSensitivity * 100)}
              onChange={(e) =>
                updateExpressionSettings({
                  eyebrowSensitivity: Number(e.target.value) / 100,
                })
              }
              className="w-full accent-[#D8C7A8]"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              <label htmlFor="expr-aperture-slider">Eye Aperture</label>
              <span>{Math.round(expressionSettings.eyeApertureScale * 100)}%</span>
            </div>
            <input
              id="expr-aperture-slider"
              type="range"
              min={80}
              max={115}
              value={Math.round(expressionSettings.eyeApertureScale * 100)}
              onChange={(e) =>
                updateExpressionSettings({
                  eyeApertureScale: Number(e.target.value) / 100,
                })
              }
              className="w-full accent-[#D8C7A8]"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              <label htmlFor="expr-pureboost-slider">Pure ASCII Boost</label>
              <span>{expressionSettings.pureAsciiExpressionBoost.toFixed(2)}×</span>
            </div>
            <input
              id="expr-pureboost-slider"
              type="range"
              min={80}
              max={200}
              value={Math.round(expressionSettings.pureAsciiExpressionBoost * 100)}
              onChange={(e) =>
                updateExpressionSettings({
                  pureAsciiExpressionBoost: Number(e.target.value) / 100,
                })
              }
              className="w-full accent-[#D8C7A8]"
            />
          </div>

          <button
            type="button"
            onClick={resetExpressionNeutral}
            className="w-full cursor-pointer border border-[var(--her-border-muted)] py-1 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
          >
            Reset Neutral
          </button>
        </div>

        <div className="space-y-2 border-t border-[var(--her-border-muted)] pt-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
              Particles
            </p>
            <span className="text-[9px] uppercase text-[var(--her-ink-secondary)]">
              {particleTelemetry
                ? `${particleTelemetry.phase} · ${particleTelemetry.activeCount}`
                : 'IDLE'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              Particle System
            </span>
            <button
              type="button"
              onClick={() =>
                updateParticleSettings({ enabled: !particleSettings.enabled })
              }
              aria-pressed={particleSettings.enabled}
              className={`cursor-pointer border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${
                particleSettings.enabled
                  ? 'border-[var(--her-accent-champagne)] text-[var(--her-accent-champagne)]'
                  : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
              }`}
            >
              {particleSettings.enabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div>
            <p className="mb-1 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              Preset
            </p>
            <div className="grid grid-cols-2 gap-1">
              {(Object.keys(PARTICLE_PRESETS) as ParticlePresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => updateParticleSettings({ preset: id })}
                  aria-pressed={particleSettings.preset === id}
                  className={`cursor-pointer border py-1 text-[10px] uppercase tracking-[0.1em] ${
                    particleSettings.preset === id
                      ? 'border-[var(--her-ink-ivory)] text-[var(--her-ink-ivory)]'
                      : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
                  }`}
                >
                  {PARTICLE_PRESETS[id].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-secondary)]">
              Cursor Force
            </p>
            <div className="grid grid-cols-2 gap-1">
              {(['repel', 'attract'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateParticleSettings({ forceMode: mode })}
                  aria-pressed={particleSettings.forceMode === mode}
                  className={`cursor-pointer border py-1 text-[10px] uppercase tracking-[0.12em] ${
                    particleSettings.forceMode === mode
                      ? 'border-[var(--her-accent-champagne)] text-[var(--her-ink-ivory)]'
                      : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {(
            [
              ['densityScale', 'Density', 40, 140],
              ['sizeScale', 'Size', 60, 180],
              ['intensity', 'Intensity', 30, 160],
              ['disintegrationStrength', 'Disintegration', 30, 180],
              ['reconstructionSpeed', 'Reconstruction', 40, 180],
              ['cursorRadius', 'Cursor Radius', 8, 45],
            ] as const
          ).map(([key, label, min, max]) => (
            <div key={key}>
              <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.12em] text-[var(--her-ink-secondary)]">
                <label htmlFor={`particle-${key}`}>{label}</label>
                <span>{Math.round(particleSettings[key] * 100)}%</span>
              </div>
              <input
                id={`particle-${key}`}
                type="range"
                min={min}
                max={max}
                value={Math.round(particleSettings[key] * 100)}
                onChange={(e) =>
                  updateParticleSettings({ [key]: Number(e.target.value) / 100 })
                }
                className="w-full accent-[#D8C7A8]"
              />
            </div>
          ))}

          <div className="grid grid-cols-3 gap-1 pt-1">
            <button
              type="button"
              onClick={() => issueParticleCommand('disintegrate')}
              className="cursor-pointer border border-[var(--her-border-muted)] py-1 text-[9px] uppercase tracking-[0.08em] text-[var(--her-ink-ivory)] hover:border-[var(--her-accent-champagne)]"
            >
              Disintegrate
            </button>
            <button
              type="button"
              onClick={() => issueParticleCommand('reconstruct')}
              className="cursor-pointer border border-[var(--her-border-muted)] py-1 text-[9px] uppercase tracking-[0.08em] text-[var(--her-ink-ivory)] hover:border-[var(--her-accent-champagne)]"
            >
              Reconstruct
            </button>
            <button
              type="button"
              onClick={() => issueParticleCommand('reset')}
              className="cursor-pointer border border-[var(--her-border-muted)] py-1 text-[9px] uppercase tracking-[0.08em] text-[var(--her-ink-secondary)] hover:text-[var(--her-ink-ivory)]"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="space-y-2 border-t border-[var(--her-border-muted)] pt-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
              Aurora Flow
            </p>
            <button
              type="button"
              onClick={() =>
                updateAuroraSettings({ enabled: !auroraSettings.enabled })
              }
              aria-pressed={auroraSettings.enabled}
              className={`cursor-pointer border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${
                auroraSettings.enabled
                  ? 'border-[var(--her-accent-champagne)] text-[var(--her-accent-champagne)]'
                  : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
              }`}
            >
              {auroraSettings.enabled ? 'On' : 'Off'}
            </button>
          </div>

          {(
            [
              ['flowStrength', 'Flow Strength', 0, 180],
              ['waveSpeed', 'Wave Speed', 30, 200],
              ['waveIntensity', 'Wave Glow', 0, 150],
              ['cursorInfluence', 'Cursor Fluid', 0, 160],
            ] as const
          ).map(([key, label, min, max]) => (
            <div key={key}>
              <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.12em] text-[var(--her-ink-secondary)]">
                <label htmlFor={`aurora-${key}`}>{label}</label>
                <span>{Math.round(auroraSettings[key] * 100)}%</span>
              </div>
              <input
                id={`aurora-${key}`}
                type="range"
                min={min}
                max={max}
                value={Math.round(auroraSettings[key] * 100)}
                onChange={(e) =>
                  updateAuroraSettings({ [key]: Number(e.target.value) / 100 })
                }
                className="w-full accent-[#D8C7A8]"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={triggerAuroraWave}
            className="w-full cursor-pointer border border-[var(--her-border-muted)] py-1 text-[10px] uppercase tracking-[0.14em] text-[var(--her-ink-ivory)] hover:border-[var(--her-accent-champagne)]"
          >
            Trigger Aurora Wave
          </button>
        </div>

        <div className="space-y-2 border-t border-[var(--her-border-muted)] pt-3">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
            Colour Grading
          </p>
          {(
            [
              ['brightness', 'Brightness', -20, 25],
              ['contrast', 'Contrast', 75, 145],
              ['saturation', 'Saturation', 70, 155],
              ['vibrance', 'Vibrance', 0, 60],
              ['shadowLift', 'Shadow Lift', 0, 22],
              ['glyphLuminance', 'Glyph Luma', 75, 150],
              ['glowIntensity', 'Aurora Glow', 0, 100],
            ] as const
          ).map(([key, label, min, max]) => (
            <div key={key}>
              <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.12em] text-[var(--her-ink-secondary)]">
                <label htmlFor={`cg-${key}`}>{label}</label>
                <span>{Math.round(colorGrading[key] * 100)}%</span>
              </div>
              <input
                id={`cg-${key}`}
                type="range"
                min={min}
                max={max}
                value={Math.round(colorGrading[key] * 100)}
                onChange={(e) =>
                  updateColorGrading({ [key]: Number(e.target.value) / 100 })
                }
                className="w-full accent-[#D8C7A8]"
              />
            </div>
          ))}
        </div>

        <div className="space-y-2 border-t border-[var(--her-border-muted)] pt-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--her-accent-champagne)]">
              Performance
            </p>
            <button
              type="button"
              onClick={togglePerfTest}
              aria-pressed={perfTestActive}
              className={`cursor-pointer border px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] ${
                perfTestActive
                  ? 'border-[var(--her-accent-champagne)] text-[var(--her-accent-champagne)]'
                  : 'border-[var(--her-border-muted)] text-[var(--her-ink-secondary)]'
              }`}
            >
              {perfTestActive ? 'Stop Test' : 'Perf Test'}
            </button>
          </div>

          <div className="space-y-1 text-[10px] text-[var(--her-ink-secondary)]">
            <div className="flex justify-between">
              <span>FPS (Now / Avg)</span>
              <span className="text-[var(--her-ink-ivory)]">
                {perfTelemetry
                  ? `${perfTelemetry.currentFps} / ${perfTelemetry.averageFps} FPS`
                  : 'Measuring…'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Frame Time</span>
              <span>
                {perfTelemetry ? `${perfTelemetry.frameTimeMs} ms` : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Consistency</span>
              <span>
                {perfTelemetry ? `${perfTelemetry.consistencyPct}%` : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Dropped Est.</span>
              <span>{perfTelemetry ? perfTelemetry.droppedFrames : 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Est. Refresh</span>
              <span>
                {perfTelemetry ? `~${perfTelemetry.estimatedRefreshHz} Hz` : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Adaptive Quality</span>
              <span className="uppercase text-[var(--her-ink-ivory)]">
                {perfTelemetry?.qualityLevel ?? 'ultra'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Mode / Quality</span>
              <span className="uppercase">
                {renderMode} · {pureAsciiSettings.quality}
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
