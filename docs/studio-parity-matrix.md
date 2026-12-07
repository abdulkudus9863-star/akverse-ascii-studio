# Studio parity matrix

This is the working checklist for improving the 16 studios without changing the production runtime. Status describes repository/source organization, not a claim that every browser interaction has already been manually retested.

## Status definitions

- **Mapped** — catalog entry points to the current source file.
- **Automated baseline** — repository tests cover the source or its integrity.
- **Parity review pending** — compare the modular source with the current production implementation and record any differences.
- **Browser validation pending** — verify the behaviour in a real browser, including Android where touch/camera is involved.
- **Ready for integration review** — all required checks pass and integration can be considered separately.

## Ten core renderer studios

| Studio | Source | Current baseline | Required parity checks |
|---|---|---|---|
| Classic ASCII | `src/studios/classic-ascii.js` | Mapped; automated baseline | Character mapping, brightness sampling, density, resize, animation and stop cleanup |
| Neon Particle | `src/studios/neon-particle.js` | Mapped; automated baseline | Particle distribution, colour/glow, frame pacing, resize and animation cleanup |
| Living Portrait | `src/studios/living-portrait.js` | Mapped; automated baseline | Blink/breath/pointer behaviour, reduced motion, frame scheduling and stop cleanup |
| Magic Brush | `src/studios/magic-brush.js` | Mapped; automated baseline | Brush input, reveal boundaries, pointer/touch parity and reset |
| Pixel Studio | `src/studios/pixel-studio.js` | Mapped; automated baseline | Pixel scale, sampling, canvas bounds, density and resize |
| Sketch Studio | `src/studios/sketch-studio.js` | Mapped; automated baseline | Edge/line appearance, contrast, scale and resize |
| Glitch Studio | `src/studios/glitch-studio.js` | Mapped; automated baseline | Slice displacement, clipping, deterministic bounds and resize |
| Halftone Studio | `src/studios/halftone-studio.js` | Mapped; automated baseline | Dot radius/spacing, luminance mapping, clipping and density |
| Typography Studio | `src/studios/typography-studio.js` | Mapped; automated baseline | Glyph mapping, spacing, line layout, density and clipping |
| Liquid Mosaic | `src/studios/liquid-mosaic.js` | Mapped; automated baseline | Tile sampling, density, colour mapping, bounds and resize |

For each core renderer, verify the injected runtime contract, missing-dependency failure behaviour, no hidden global dependencies, no unintended DOM mutation, stable repeated rendering, and complete cancellation/cleanup.

## Six specialized interactive studios

| Studio | Production engine | Current baseline | Required parity checks |
|---|---|---|---|
| Live Camera Studio | `engines/live-camera-studio.js` | Production engine retained; automated integrity coverage | Permission denial, pending-start cancellation, track shutdown, MediaPipe load/retry, first-result readiness, hand gestures and Android camera |
| AR Creative Studio | `engines/ar-creative-studio.js` | Production engine retained; automated integrity coverage | Camera lifecycle, tracking readiness, overlay alignment, resize, visibility changes and GPU/resource cleanup |
| AKVERSE Air Draw | `engines/air-draw-studio.js` | Production engine retained; automated integrity coverage | Hand tracking, drawing continuity, stroke bounds/limits, touch/camera lifecycle and cleanup |
| AKVERSE Hand Frame | `engines/hand-frame-studio.js` | Production engine retained; automated integrity coverage | Hand detection, frame placement, gesture stability, permission denial and cleanup |
| AKVERSE Rasengan Studio | `engines/rasengan-studio.js` | Production engine retained; automated integrity coverage | Gesture response, animation pacing, repeated start/stop, resize and resource disposal |
| AKVERSE Particle Morph Studio | `engines/particle-morph-studio.js` | Production engine retained; automated integrity coverage | Typed-array allocation, GPU buffer reuse, DPR/resize, particle bounds, frame pacing and WebGL disposal |

Specialized studios are not raster renderer factories. Keep their dedicated engine lifecycle and adapters separate unless a future design proves a safe common contract.

## Shared product regression gates

Every batch must preserve:

- All 16 studio launchers and their existing identifiers/routes.
- Five formation animations: Fly In, Spiral, Scan Reveal, Explosion Assemble and Wave Sweep.
- Six touch effects: Particle Burst, Ripple Wave, Magnetic Pull, Electric Shockwave, Touch Trail and Chromatic Pulse.
- Image upload, preview, PNG export, reset, fullscreen and Code Workspace.
- Camera permission flow, camera stop on navigation, hand-tracking readiness and Android touch behaviour.
- PWA manifest, service-worker offline shell and update activation.

## Execution order

1. **Baseline freeze:** record production behaviour and current test results; no production changes.
2. **Core source audit:** inspect the ten modular files against the production renderers, one studio at a time. Fix shared runtime contract issues before studio-specific differences.
3. **Core parity batches:** work in small groups (Classic/Neon/Living; Magic Brush/Pixel/Sketch; Glitch/Halftone/Typography/Liquid Mosaic). Add deterministic tests for each corrected issue.
4. **Specialized engine audit:** review camera lifecycle and MediaPipe first, then Air Draw/Hand Frame, then AR/Rasengan/Particle Morph. Keep changes isolated and regression-tested.
5. **Browser verification:** test preview on desktop and Android; record which checks were actually performed and by whom.
6. **Integration decision:** only after parity and browser validation, create a separate integration proposal/branch. Do not replace the production entry point as part of this source-only plan.
7. **Release:** production merge/deployment requires separate explicit approval.

## Current verified checkpoint

- Canonical catalog lists 16 unique studios: ten core renderers and six specialized engines.
- Catalog test verifies every listed source path exists.
- GitHub Actions run for catalog commit `860afeabb38e0a9196dd7e0c9ed4a6220af8a282` completed successfully.
- This confirms repository automation passed; it does not certify manual browser/Android parity.
