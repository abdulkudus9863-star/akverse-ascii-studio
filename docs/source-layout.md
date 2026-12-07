# AKVERSE ASCII STUDIO — source layout

This branch is the isolated source-maintenance workspace. The self-contained root `index.html` remains the production app entry point. The modular renderer files and catalog under `src/` are independently testable and are not imported by the production page yet.

## Complete studio inventory

The product contains **16 studios**, represented in the canonical `src/studios/catalog.js` catalog.

### Ten core raster/portrait studios

1. Classic ASCII — `src/studios/classic-ascii.js`
2. Neon Particle — `src/studios/neon-particle.js`
3. Living Portrait — `src/studios/living-portrait.js`
4. Magic Brush — `src/studios/magic-brush.js`
5. Pixel Studio — `src/studios/pixel-studio.js`
6. Sketch Studio — `src/studios/sketch-studio.js`
7. Glitch Studio — `src/studios/glitch-studio.js`
8. Halftone Studio — `src/studios/halftone-studio.js`
9. Typography Studio — `src/studios/typography-studio.js`
10. Liquid Mosaic — `src/studios/liquid-mosaic.js`

### Six specialized interactive studios

11. Live Camera Studio — `engines/live-camera-studio.js`
12. AR Creative Studio — `engines/ar-creative-studio.js`
13. AKVERSE Air Draw — `engines/air-draw-studio.js`
14. AKVERSE Hand Frame — `engines/hand-frame-studio.js`
15. AKVERSE Rasengan Studio — `engines/rasengan-studio.js`
16. AKVERSE Particle Morph Studio — `engines/particle-morph-studio.js`

The six specialized studios remain dedicated browser engines because they own camera permission, MediaPipe tracking, Three.js/WebGL rendering, and their own UI lifecycle. They are catalogued from `src/studios/catalog.js`, but are not falsely represented as migrated ES-module renderer factories.

## Shared creative interactions

- Five formation animations: Fly In, Spiral, Scan Reveal, Explosion Assemble, and Wave Sweep.
- Six touch effects: Particle Burst, Ripple Wave, Magnetic Pull, Electric Shockwave, Touch Trail, and Chromatic Pulse.
- The compatibility baseline also includes local image processing, a 15 MB upload limit, PNG export, reset, fullscreen preview, PWA install flow, and Code Workspace.

## Source layout

- `src/studios/` — ten modular core renderer factories and the canonical 16-studio catalog.
- `src/runtime/` — shared raster animation/touch runtime and dependency contract.
- `engines/` — six specialized interactive browser engines plus the exclusive-studio router.
- `tests/` — renderer smoke tests and static application-integrity checks.
- `docs/` — implementation and release notes.

## Migration boundary

The production app still runs from root `index.html`. The ten modules under `src/studios/` are extracted renderer snapshots and are not yet wired into that page. The six specialized studios continue to run from `engines/`. The catalog is an inventory/source map, not a runtime loader.

Do not switch the production entry point to the modular source until each renderer has parity with its current production behaviour and passes browser-level regression checks. In particular, preserve camera start/stop cancellation, hand-tracking readiness and gesture behaviour, GPU resource cleanup, navigation cleanup, and Android touch interactions.

## Safety and release gates

1. Keep the production entry point and Vercel alias unchanged while working on this branch.
2. Run renderer smoke tests and application-integrity tests on every branch push.
3. Verify all 16 catalog entries map to existing source files and all inline production scripts parse.
4. Deploy only a preview for visual and interaction testing.
5. Test desktop and Android behaviour, especially all 16 studio launchers, image upload, studio switching, replay/animation cleanup, touch interactions, camera permissions, hand tracking, PNG export, fullscreen, and PWA cache refresh.
6. Merge and deploy production only after preview testing and explicit approval.

Automated smoke/static tests do not replace real-browser visual and interaction testing. This source update does not change the production runtime.
