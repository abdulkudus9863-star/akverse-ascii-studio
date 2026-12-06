# AKVERSE ASCII STUDIO — Studio Function Audit

Audit baseline: branch `studio-function-audit-fix`, based on the Particle Morph production feature line.

## Studio lifecycle contract
Every studio must have:
1. One global opener that hides the gallery and deactivates every other studio.
2. One camera start function that requests camera access only after the user taps Start.
3. One stop function that cancels animation frames, stops every MediaStream track, clears `video.srcObject`, closes tracking models, and resets controls.
4. One Back handler that stops that studio and restores the gallery.
5. No navigation side effects owned by another studio. Shared navigation belongs to `engines/exclusive-studio-router.js`.

## Function inventory

| Studio | Open function | Start function | Stop function | Back control |
|---|---|---|---|---|
| Classic / core ASCII and image engines | `openAKStudio(mode)` in `index.html` | Image selection / render path; no camera | `stop()` cancels the core render RAF | `#back` |
| Live Camera | `openAKLiveCamera()` in `engines/live-camera-studio.js` | `startCamera()` | `stopCamera()` | `#cameraBack` |
| AR Creative | `openAKARStudio()` in `engines/ar-creative-studio.js` | `startCamera()` | `stopCamera()` | `#arBack` via `leave()` |
| Air Draw | `openAKAirDraw()` in `engines/air-draw-studio.js` | `startCamera()` | `stopCamera()` | `#airBack` via `leave()` |
| Hand Frame | `openAKHandFrame()` in `engines/hand-frame-studio.js` | `startCamera()` | `stopCamera()` | `#hfBack` via `leave()` |
| Rasengan | `openAKRasengan()` in `engines/rasengan-studio.js` | `startCamera()` | `stopCamera()` | `#rsBack` via `leave()` |
| Particle Morph | `openAKParticleMorph()` in `engines/particle-morph-studio.js` | `startCamera()` | `stopCamera()` | `#pmBack` via `leave()` |

## Defects found and corrected
- Dashboard visibility was inconsistent: several openers used ordinary `element.style.display` assignments while Back handlers used `!important`. The ordinary assignment could not override an earlier important inline value. All open/close operations now use `style.setProperty('display', value, 'important')`.
- Particle Morph contained a second, competing navigation wrapper around other studio openers. That wrapper has been removed; navigation is centralized.
- Rasengan had a duplicate `id="rasenganStudio"` nested root. The duplicate root has been removed so the panel has one stable DOM identity.
- Shared lifecycle now closes running camera sessions before switching, hides every non-target panel, and restores the gallery on Back.

## Shared lifecycle
`engines/exclusive-studio-router.js` wraps all seven opener functions after the engines load. It manages panel exclusivity, camera stop buttons, home visibility, and Back navigation. Individual studios retain their own rendering, gesture, and camera logic.

## Verification required before production
- Parse every inline script and every standalone engine/router script.
- Confirm all seven opener names exist and are routed.
- Confirm each target panel ID is unique and present.
- Confirm each camera studio has Start, Stop, and Back controls.
- Confirm service worker cache version and router precache entry.
- Manually test every studio on Android Chrome: open, start camera if applicable, stop, Back, and switch to another studio.
