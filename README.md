# AKVERSE ASCII STUDIO

A browser-based creative coding studio by AKVERSE Technologies for transforming photographs into ASCII art and interactive visual portraits.

**Live app:** https://akverse-ascii-studio.vercel.app

## Studios

- Classic ASCII — photographs rendered with character-based art.
- Neon Particle — portraits formed from animated particles.
- Living Portrait — animated ASCII portrait with breathing, blinking and cursor-follow effects.
- Magic Brush — reveal the original colour photograph through a monochrome ASCII layer.
- Pixel, Sketch, Glitch, Halftone and Typography — additional visual treatments.

## Interactions

- Four formation animations: Fly In, Spiral, Scan Reveal and Explosion Assemble.
- Five touch effects: Particle Burst, Ripple Wave, Magnetic Pull, Electric Shockwave and Touch Trail.
- Portrait preview, fullscreen mode, replay, reset and PNG export.
- Responsive layout and installable Progressive Web App support.

## Run locally

This project is a static browser application. Open `index.html` in a modern browser or serve the repository with a local static web server.

## Privacy

Image processing is designed to run in the browser. The app accepts JPG, PNG and WebP images and processes them client-side; it does not require an account.

## Repository contents

- `index.html` — production application.
- `sw.js` — service worker (production cache version v31).
- `icon.svg` — application icon.

The live production build is the reference for the current interface and behavior.

---

Developed by **AKVERSE Technologies**.


## Source organization

The `source-organization` branch contains a reviewable source layout under `src/studios/`, `src/runtime/` and `docs/`. These files are dependency-injected ES module factories extracted from the verified production renderer functions. The root `index.html` remains the unchanged production entry point; the modules are not yet wired into it. See [docs/source-layout.md](docs/source-layout.md) for integration status and the required validation steps.


## Runtime contract status

The renderer factories now receive an explicit host-runtime object. The shared contract lives at `src/runtime/create-studio-runtime.js` and validates the core DOM, canvas, image, animation, and touch helpers before renderer construction. Raster rendering and Magic Brush state are passed through the runtime object.

The current checks cover JavaScript parsing and factory construction with a mock runtime. They do **not** yet prove pixel output, animation timing, touch interactions, or production integration. The modular files remain a development refactor; the self-contained root `index.html` is still the application entry point and remains unchanged. Do not switch production to these modules until browser-level parity tests pass.

## Live Camera Studio hand effects

Live Camera Studio can optionally load MediaPipe Hands after the user starts the camera. Hand landmarks are processed in the browser and support up to two hands. Open-palm gestures and hand movement trigger pixel bursts/trails; two-hand separation triggers a larger burst. The camera feed is not uploaded by the hand-tracking feature. The hand-tracking library and its model are loaded from jsDelivr at runtime, so hand effects require an internet connection; the camera renderer continues to work if that dependency is unavailable.
