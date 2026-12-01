# HER.exe — Architecture & Phase 02+ Extension Contracts

## Overview

Phase 01 establishes a modular, data-driven foundation for **HER.exe**, a cinematic monochromatic interactive digital portrait experience built with Vite, React, TypeScript, and Tailwind CSS.

## Module Layout

- `src/config/portraits.ts`: Single source of truth (`PORTRAIT_COLLECTION`) for all nine local portrait photographs under `public/assets/portrait/`. `photo-05-primary-portrait.jpg` (`id: 'photo-05'`) is designated as the primary portrait candidate. Components never hardcode asset paths.
- `src/types/experience.ts`: Core domain types (`PortraitAsset`, `ExperienceState`, `FrameContext`, `CanvasExtensionHook`, and typed Phase 02+ hook contracts).
- `src/styles/tokens.css` & `src/index.css`: Deep void-black (`#050505`), ivory-white (`#f5f2eb`), muted ivory (`#b5b0a4`), monospace technical typography, and `@media (prefers-reduced-motion: reduce)` rules.
- `src/engine/animationLoop.ts`: `AnimationLoop` manages `requestAnimationFrame`, delta-time clamping (`<= 100ms`), `visibilitychange` pause/resume, and single-frame rendering under reduced motion.
- `src/engine/canvasRenderer.ts`: `PortraitCanvasRenderer` manages HiDPI `<canvas>` sizing, aspect-preserving `1280×720` monochromatic rendering with subtle radial vignette, and ordered `onBeforeRender` / `onAfterRender` hooks.
- `src/engine/audioEngine.ts`: `AudioEngine` wraps the Web Audio API behind explicit user activation (`activate()`), never auto-playing on mount.
- `src/state/experienceStore.tsx`: React context + reducer managing active portrait, load status, experience phase, audio status, reduced-motion override, and registered canvas extension hooks.
- `src/components/`: `AppShell`, `PortraitStage`, `HudOverlay`, and `AudioControl`.

## Architectural Decisions

1. **Landscape 16:9 Containment:** All nine verified photographs are `1280×720` landscape. `PortraitCanvasRenderer` uses aspect-preserving `contain` scaling so both wide desktop viewports and narrow mobile screens frame the full subject without distortion or unintended cropping.
2. **Explicit Audio Activation:** Modern browsers block unprompted audio playback. `AudioEngine` starts in `'locked'` (or `'unsupported'`) and only constructs/resumes `AudioContext` inside a user-initiated click handler.
3. **Reduced Motion First-Class Support:** Both OS-level `prefers-reduced-motion: reduce` and an in-app HUD toggle disable continuous breathing motion and CSS transitions, falling back to crisp single-frame canvas renders.

## Phase 02+ Extension Contracts

Future phases plug into `PortraitCanvasRenderer` via `registerExtensionHook(hook)` (exposed through `useExperience().registerExtensionHook`) without modifying the shell or portrait registry:

- `AsciiConversionHook` (`kind: 'ascii-conversion'`): Luminance-to-glyph matrix pass over the active portrait buffer.
- `LandmarkDetectionHook` (`kind: 'landmark-detection'`): Facial landmark coordinate extraction and caching.
- `EyeTrackingHook` (`kind: 'eye-tracking'`): Gaze vector / cursor-follow modulation driven by landmark coordinates.
- `EyebrowAnimationHook` (`kind: 'eyebrow-animation'`): Subtle micro-expression displacement.
- `ParticlePhysicsHook` (`kind: 'particle-physics'`): Ambient dust/glyph particle field.
- `InteractiveExpressionHook` (`kind: 'interactive-expression'`): Pointer/touch-reactive expression blending.
- `RomanticRevealHook` (`kind: 'romantic-reveal'`): Staged narrative/visual reveal sequence.

