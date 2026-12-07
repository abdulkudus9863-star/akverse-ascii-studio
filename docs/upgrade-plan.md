# AKVERSE ASCII STUDIO — source upgrade plan

## Goal

Maintain a complete, testable source map for all 16 production studios while preserving the working production app. This is a source-maintenance effort, not a production rewrite.

## Phase 1 — canonical 16-studio inventory

- Keep the ten extracted raster/portrait renderer modules under `src/studios/`.
- Add a canonical catalog that identifies all 16 studios, their category, source path, and core renderer export where applicable.
- Map the six specialized camera/interactive studios to their existing dedicated engines under `engines/`.
- Test catalog completeness and source-path consistency.

## Phase 2 — core renderer parity

- Review all ten modular renderer snapshots against their production counterparts in `index.html`.
- Verify image processing, canvas sizing, rendering output, animation lifecycle, touch handling, and status feedback.
- Add deterministic tests for edge cases and cleanup before changing renderer implementation.
- Keep existing host dependency contracts explicit; avoid hidden globals and unintended DOM mutation.

## Phase 3 — specialized engine hardening

- Preserve the six dedicated engines and their existing UI contracts.
- Review camera permission, async startup cancellation, stream/track cleanup, visibility/pagehide handling, and repeated start/stop.
- Review MediaPipe load failure/retry and first-result readiness for hand tracking.
- Review AR/Three.js and Particle Morph WebGL resource disposal and resize behaviour.
- Do not move these engines into the raster renderer runtime; their lifecycle and rendering requirements differ.

## Phase 4 — integration readiness

- Only after parity tests pass, design a separate adapter/integration layer for the ten core modules.
- Keep the six specialized engines isolated until their dedicated lifecycle adapters are independently verified.
- Compare preview behaviour with the current production build on desktop and Android.
- Preserve all 16 launchers, existing controls, routes, Code Workspace, PWA behaviour, and export flow.

## Release validation

- Automated renderer and app-integrity tests must pass.
- Verify the catalog lists exactly 16 unique IDs: ten core studios and six specialized engines.
- Check every catalog source path exists in the repository.
- Preview must be inspected for console errors and visual regressions.
- Manually test all 16 studios, five formation animations, six touch effects, upload, export, reset, fullscreen, camera permission/start/stop, hand tracking, and PWA update.
- Production remains untouched until explicit approval.
