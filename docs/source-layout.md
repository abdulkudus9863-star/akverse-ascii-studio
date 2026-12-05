# AKVERSE ASCII STUDIO — source layout

This branch is the isolated application-upgrade workspace. The self-contained root `index.html` remains the app entry point; the ES modules under `src/studios/` are independently testable renderer snapshots and are not imported by the page yet.

## Current application scope

- Ten studios: Classic ASCII, Neon Particle, Living Portrait, Magic Brush, Pixel, Sketch, Glitch, Halftone, Typography, and Liquid Mosaic.
- Five formation animations: Fly In, Spiral, Scan Reveal, Explosion Assemble, and Wave Sweep.
- Six touch effects: Particle Burst, Ripple Wave, Magnetic Pull, Electric Shockwave, Touch Trail, and Chromatic Pulse.
- Existing local image processing, 15 MB upload limit, PNG export, reset, fullscreen preview, PWA install flow, and Code Workspace remain part of the compatibility baseline.

## Source layout

- `src/studios/` — renderer factories with injected runtime dependencies.
- `src/runtime/` — shared raster animation/touch runtime and dependency contract.
- `tests/` — renderer smoke tests and static application integration checks.
- `docs/` — implementation and release notes.

## Safety and release gates

1. Keep `main` and the production Vercel alias unchanged while working on this branch.
2. Run the renderer smoke tests and application integrity tests on every branch push.
3. Verify all inline scripts parse and the new studio, animation, touch effect, and Code Workspace source mapping are present.
4. Deploy only a preview from this branch for visual and interaction testing.
5. Test desktop and Android behaviour, especially image upload, switching studios, replay/animation cleanup, touch interactions, PNG export, fullscreen, and PWA cache refresh.
6. Merge and deploy production only after preview testing and explicit approval.

The automated tests are smoke/static checks, not a substitute for browser-level visual and interaction testing. No production integration of the extracted ES modules is implied by this branch.
