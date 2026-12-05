# Source layout

This branch introduces a safe, reviewable source organization for AKVERSE ASCII STUDIO.

## Directories

- `src/studios/` — one source snapshot per visual studio renderer.
- `src/runtime/` — shared raster animation/touch rendering logic.
- `docs/` — project architecture and maintenance notes.

## Important compatibility note

The production app remains served by the existing root `index.html`. The JavaScript functions in this branch were extracted from the verified production source without changing their implementation. They are organized snapshots, not yet imported ES modules: several rely on shared globals and runtime state declared in the current application. This branch deliberately does not replace the live entry point or change Vercel deployment behavior.

## Safe next refactor

Before converting these snapshots into ES modules, identify and explicitly pass their shared dependencies (canvas/context, source image, luminance helper, animation state, pointer/touch state and UI controls). Then add a browser smoke test for every studio, all four formation animations and all five touch effects. Only after those tests pass should the modular entry point replace the inline production script.
