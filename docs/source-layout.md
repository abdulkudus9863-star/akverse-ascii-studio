# Source layout and modularization

This branch contains a safe, reviewable modularization pass for AKVERSE ASCII STUDIO.

## Structure

- `src/studios/` — nine individual renderer factories:
  - Classic ASCII
  - Neon Particle
  - Living Portrait
  - Magic Brush
  - Pixel
  - Sketch
  - Glitch
  - Halftone
  - Typography
- `src/runtime/` — shared raster animation/touch renderer factory.
- `docs/` — architecture and integration notes.

## Dependency injection

Each renderer now exports a factory that accepts a `runtime` dependency object and returns its renderer function. The shared raster runtime follows the same pattern. This makes the dependencies explicit at the module boundary rather than relying on implicit page globals.

## Integration status

The root `index.html` remains the unchanged production entry point. These ES modules are not yet imported by the page. The original production app remains the compatibility reference while the runtime dependency contract is audited and wired.

Before changing the production entry point:
1. Confirm each factory's exact runtime dependencies against the current inline app code.
2. Build a single runtime adapter that supplies those dependencies.
3. Add browser tests for all nine studios, four formation animations, five touch effects, image upload, PNG export, fullscreen, and mobile layout.
4. Verify the app on desktop and Android before merging this branch.


## Runtime contract status

The renderer factories now receive an explicit host-runtime object. The shared contract lives at `src/runtime/create-studio-runtime.js` and validates the core DOM, canvas, image, animation, and touch helpers before renderer construction. Raster rendering and Magic Brush state are passed through the runtime object.

The animated Classic ASCII, Neon Particle, and Living Portrait renderers now expose a `stop()` method that cancels their renderer-owned animation frame. The smoke tests verify that cleanup hook is present and invokes frame cancellation. This is a lifecycle contract check, not proof of visual parity or of every host-level stop/switch sequence. The current checks cover JavaScript parsing and factory construction with a mock runtime. They do **not** yet prove pixel output, animation timing, touch interactions, or production integration. The modular files remain a development refactor; the self-contained root `index.html` is still the application entry point and remains unchanged. Do not switch production to these modules until browser-level parity tests pass.
