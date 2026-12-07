# AKVERSE ASCII STUDIO

**An interactive creative-coding studio for image-driven ASCII art, particles and experimental visual effects.**

AKVERSE ASCII STUDIO turns images into animated visual experiences through a collection of 16 creative studios, formation animations and touch interactions. The project is developed by **AKVERSE Technologies**.

- **Live application:** https://akverse-ascii-studio.vercel.app/
- **Repository:** https://github.com/abdulkudus9863-star/akverse-ascii-studio
- **Production branch:** `restore/16-studios-pr6-fixes`

---

## The 16 studios

### Core image and portrait studios

These ten studios are represented by the raster/portrait renderer set in the production application:

| Studio | What it does |
|---|---|
| Classic ASCII | Converts image detail into character-based ASCII artwork. |
| Neon Particle | Builds an animated portrait from glowing particles. |
| Living Portrait | Adds animated portrait behaviour such as breathing, blinking and pointer-follow interaction. |
| Magic Brush | Combines an ASCII treatment with brush-based image reveal. |
| Pixel Studio | Creates a block-based pixel treatment from the source image. |
| Sketch Studio | Produces a sketch-like, edge-focused image treatment. |
| Glitch Studio | Applies displaced bands and digital glitch styling. |
| Halftone Studio | Reinterprets image tone using halftone dots. |
| Typography Studio | Reconstructs image values with a changing typographic pattern. |
| Liquid Mosaic | Creates a tiled mosaic treatment with a liquid-inspired colour blend. |

### Specialized interactive studios

These six studios are implemented as dedicated engines under `engines/`:

| Studio | Engine |
|---|---|
| Live Camera Studio | `engines/live-camera-studio.js` |
| AR Creative Studio | `engines/ar-creative-studio.js` |
| AKVERSE Air Draw | `engines/air-draw-studio.js` |
| AKVERSE Hand Frame | `engines/hand-frame-studio.js` |
| AKVERSE Rasengan Studio | `engines/rasengan-studio.js` |
| AKVERSE Particle Morph Studio | `engines/particle-morph-studio.js` |

The production page registers all 16 studio launchers. The specialized engines are kept separate from the ten core image/portrait renderers.

## Creative interactions

The shared portrait workflow includes five formation animations:

- Fly In
- Spiral
- Scan Reveal
- Explosion Assemble
- Wave Sweep

Six touch effects are available in the shared interaction system:

- Particle Burst
- Ripple Wave
- Magnetic Pull
- Electric Shockwave
- Touch Trail
- Chromatic Pulse

The application also includes image upload, a live preview, replay/reset controls, PNG export, a Code Workspace, and responsive layouts. Camera-based experiences require the user to grant camera permission.

## Camera and hand tracking

Live Camera Studio uses the browser camera APIs after the user starts the camera. Optional hand tracking loads MediaPipe assets at runtime. Hand landmarks are processed in the browser to drive supported hand interactions.

Hand tracking depends on external model/library assets and therefore requires an internet connection when those assets are not already available. Camera access is permission-based; stop the camera when leaving the experience.

## Privacy

- The app does not require an account to use its core image-creation workflow.
- Image input is handled in the browser by the application.
- Camera features require explicit browser permission and should only be started when the user chooses to use them.
- Live Camera hand tracking loads third-party MediaPipe assets at runtime.

Avoid uploading images or enabling camera access unless you are comfortable using them in the application.

## Project structure

```text
.
├── index.html                 # Self-contained production application
├── engines/                   # Six specialized studio engines and router
├── src/
│   ├── runtime/               # Shared runtime adapters for modular renderers
│   └── studios/               # Ten extracted core studio renderer modules
├── tests/                     # Automated renderer and app-integrity tests
├── docs/                      # Source layout and upgrade notes
├── manifest.webmanifest       # PWA manifest
├── sw.js                      # Service worker and offline shell
└── icon.svg                   # Application icon
```

### Important source-layout note

The production application entry point is currently the self-contained root `index.html`. The ten files under `src/studios/` and shared modules under `src/runtime/` are a separately organized, testable source-refactor workspace. They are **not yet wired into the production entry point**. The dedicated engines under `engines/` are referenced by the production application.

Do not treat the extracted modules as the production runtime until integration and browser-parity validation have been completed. See [docs/source-layout.md](docs/source-layout.md) and [docs/upgrade-plan.md](docs/upgrade-plan.md) for the refactor status and release gates.

## Run locally

The production app is a static browser application.

1. Clone the repository.
2. Open the project directory.
3. Serve the directory with any local static HTTP server.
4. Open the local address in a modern browser.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

Some browser capabilities, especially camera access, require a secure context such as HTTPS or localhost.

## Automated tests

The repository includes Node.js test scripts. Use Node.js 22 or a compatible current Node release.

```bash
npm test
```

The tests provide renderer smoke checks and static application-integrity checks. Passing these tests does not replace real-browser testing. Before a release, manually verify image upload, all 16 studio launchers, camera permission/start/stop, hand tracking, touch effects, export, navigation cleanup, and PWA refresh on desktop and Android.

## Progressive Web App

The project includes `manifest.webmanifest` and `sw.js` for installable PWA behaviour and an offline application shell. The current production service-worker cache identifier is **`akverse-ascii-studio-v65`**. Installed clients may need to close and reopen the app or refresh to activate an updated service worker.

## Contributing and release safety

- Preserve all 16 studio launchers and their dedicated engines.
- Keep the production entry point and extracted source-refactor modules clearly distinguished.
- Run `npm test` after code changes.
- Test the change in a preview before production deployment.
- Do not deploy to production without explicit release approval.

---

**Developed by AKVERSE Technologies.**
