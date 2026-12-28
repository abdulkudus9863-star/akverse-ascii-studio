import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const serviceWorker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const lifecycleRouter = readFileSync(new URL("../engines/exclusive-studio-router.js", import.meta.url), "utf8");
const manifest = JSON.parse(readFileSync(new URL("../manifest.webmanifest", import.meta.url), "utf8"));
const cameraEngine = readFileSync(new URL("../engines/live-camera-studio.js", import.meta.url), "utf8");
const arEngine = readFileSync(new URL("../engines/ar-creative-studio.js", import.meta.url), "utf8");
const airDrawEngine = readFileSync(new URL("../engines/air-draw-studio.js", import.meta.url), "utf8");
const crowEngine = readFileSync(new URL("../engines/crow-clone-studio.js", import.meta.url), "utf8");
const eyeEngine = readFileSync(new URL("../engines/eye-vision-studio.js", import.meta.url), "utf8");
const eyePortrait = readFileSync(new URL("../engines/eye-vision-portrait.js", import.meta.url), "utf8");

test("all inline application scripts parse", () => {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length >= 6, "expected the app's inline scripts");
  scripts.forEach(([_, source], index) => {
    assert.doesNotThrow(() => new vm.Script(source, { filename: "index-inline-" + index + ".js" }));
  });
  assert.doesNotThrow(() => new vm.Script(cameraEngine, { filename: "live-camera-studio.js" }));
});

test("seventeen studio cards are registered and Crow Clone is routed", () => {
  const modes = [...html.matchAll(/data-mode="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(modes.length, 18);
  for (const mode of ["classic", "particle", "living", "brush", "pixel", "sketch", "glitch", "halftone", "typography", "liquid", "livecamera", "ar", "airdraw", "handframe", "rasengan", "particle-morph", "crow-clone", "eye-vision"]) {
    assert.ok(modes.includes(mode), "missing studio card: " + mode);
  }
  assert.match(html, /mode==='liquid'\)renderRasterStudio\(liquidMosaicStudio/);
  assert.match(html, /function liquidMosaicStudio\(/);
  assert.match(html, /const modeOrder=\[[^;]*'liquid'/);
});

test("Wave Sweep is wired into the shared formation animation", () => {
  assert.match(html, /data-animation="wave"/);
  assert.match(html, /animationStyle==='wave'/);
  assert.match(html, /wave:'Wave Sweep'/);
});

test("Chromatic Pulse is available to the shared touch renderer", () => {
  assert.match(html, /data-touch="chromatic"/);
  assert.match(html, /e\.kind==='chromatic'/);
});

test("Code Workspace can inspect the Liquid Mosaic engine", () => {
  assert.match(html, /engines\/liquid-mosaic\.js/);
  assert.match(html, /liquidMosaicStudio/);
});

test("local image upload restrictions remain intact", () => {
  assert.match(html, /15\*1024\*1024/);
  assert.match(html, /image\/(jpeg|png|webp)/);
  assert.match(html, /Loaded locally/);
});

test("service worker cache version is advanced for installed clients", () => {
  assert.match(serviceWorker, /akverse-ascii-studio-v70/);
  assert.match(serviceWorker, /\/engines\/live-camera-studio\.js/);
  assert.match(serviceWorker, /\/engines\/air-draw-studio\.js/);
});

test("selected studio Run opens a side-by-side live preview", () => {
  assert.match(html, /id="ideLivePreview"/);
  assert.match(html, /id="runFrame"/);
  assert.match(html, /id="ideEditorWorkarea"/);
  assert.match(html, /id="runSource"/);
  assert.match(html, /'engines\/liquid-mosaic\.js':'liquid'/);
  assert.match(html, /AKVERSE_TOGGLE_SETTINGS/);
  assert.match(html, /preview-visible/);
});

test("compact settings control toggles the studio control panel", () => {
  assert.match(html, /id="ideSettingsToggle"/);
  assert.match(html, /#studio \.layout > aside\.panel/);
  assert.match(html, /STUDIO SETTINGS TOGGLED/);
});

test("studio preview layout adapts to narrow screens", () => {
  assert.match(html, /@media\(max-width:760px\)\{\.ide-editor\.preview-visible \.ide-editor-workarea/);
  assert.match(html, /grid-template-rows:minmax\(0,1fr\) minmax\(180px,43%\)/);
});

test("RUN launches only the selected studio instead of the studio gallery", () => {
  assert.match(html, /var selectedMode="[^"]+"/);
  assert.match(html, /home\.style\.display="none"/);
  assert.match(html, /window\.openAKStudio\(selectedMode\)/);
  assert.match(html, /if\(back\)back\.style\.display="none"/);
  assert.match(html, /if\(switcher\)switcher\.style\.display="none"/);
});

test("studio cards always leave Code Workspace before opening a studio", () => {
  assert.match(html, /function enter\(m\)\{mode=m;document\.body\.classList\.remove\('code-workspace'\)/);
  assert.match(html, /window\.openAKStudio=enter/);
});

test("RUN preview hides the gallery and Code Workspace", () => {
  assert.match(html, /akverse-studio-preview-isolation/);
  assert.match(html, /#codeExplorer,\.ide-shell,\.footer\{display:none!important\}/);
  assert.match(html, /code\.style\.setProperty\("display","none","important"\)/);
  assert.match(html, /studio\.style\.setProperty\("display","block","important"\)/);
});

test("selected studio runner emits a valid closing script tag and launches immediately", () => {
  assert.ok(html.includes(String.raw`<\/scr'+'ipt>`));
  assert.ok(!html.includes(String.raw`<\\/scr'+'ipt>`));
  assert.match(html, /launchSelectedStudio\(\);/);
  assert.match(html, /window\.openAKStudio\(selectedMode\)/);
});

test("Open App presents the selected studio in a full-screen overlay and can return to Code", () => {
  assert.match(html, /id="ideOpenApp"/);
  assert.match(html, /id="ideAppOverlay"/);
  assert.match(html, /id="ideAppBack"/);
  assert.match(html, /id="ideAppSettings"/);
  assert.match(html, /function showSelectedStudioFullScreen\(\)/);
  assert.match(html, /appOverlay\.appendChild\(appFrame\)/);
  assert.match(html, /function returnToCodeWorkspace\(\)/);
  assert.match(html, /appPreview\.appendChild\(appFrame\)/);
  assert.match(html, /#ideAppOverlay\{position:fixed;inset:0/);
  assert.match(html, /ideAppSettings.*AKVERSE_TOGGLE_SETTINGS/s);
});

test("Open App action stays visible in narrow mobile editor layouts", () => {
  assert.match(html, /id="ideOpenApp"/);
  assert.match(html, /\.ide-editor-actions #ideOpenApp\{display:inline-flex!important/);
  assert.match(html, /grid-template-columns:1fr 1fr!important/);
  assert.match(html, /white-space:nowrap!important/);
});

test("Live Camera Studio is isolated and requests camera only after Start", () => {
  assert.match(html, /id="liveCameraStudio"/);
  assert.match(html, /data-code-file="engines\/live-camera-studio\.js"/);
  assert.match(html, /<script src="\/engines\/live-camera-studio\.js"><\/script>/);
  assert.match(html, /fetchLiveSource\(name\)/);
  assert.match(html, /selectedMode==="livecamera"/);
  assert.match(html, /id="cameraStart"/);
  assert.match(cameraEngine, /navigator\.mediaDevices\.getUserMedia/);
  assert.match(cameraEngine, /addEventListener\('click',startCamera\)/);
  assert.match(cameraEngine, /track\.stop\(\)/);
  assert.match(html, /processed locally on your device/i);
  assert.match(html, /data-mode="livecamera"/);
});
test("Live Camera Studio supports ASCII, pixel and matrix render modes", () => {
  assert.match(html, /value="ascii"/);
  assert.match(html, /value="blocks"/);
  assert.match(html, /value="matrix"/);
  assert.match(cameraEngine, /requestAnimationFrame\(drawFrame\)/);
});

test("pixel disintegration effects are exclusive to Live Camera Studio", () => {
  assert.doesNotMatch(html, /id="pixelButtonDemo"/);
  assert.doesNotMatch(html, /id="pixelPortraitDemo"/);
  assert.match(html, /id="cameraPixelButton"/);
  assert.match(html, /id="cameraPixelPortrait"/);
  assert.match(cameraEngine, /function dissolveLiveImage\(\)/);
  assert.match(cameraEngine, /button\.addEventListener\('click',dissolveButton\)/);
  assert.match(cameraEngine, /portraitButton\.addEventListener\('click',dissolveLiveImage\)/);
  assert.match(cameraEngine, /Math\.max\(3,/);
  assert.match(html, /prefers-reduced-motion: ?reduce/);
  assert.match(cameraEngine, /camera-pixel-overlay/);
});

test("Live Camera Studio offers nine selectable image-fragment and hand effects", () => {
  for (const effect of ["explosion", "trail", "gravity", "dual", "vanish", "touch", "magnet", "ripple", "spark"]) {
    assert.match(html, new RegExp('data-camera-effect="' + effect + '"'));
  }
  assert.match(html, /PIXEL EXPLOSION/);
  assert.match(html, /PIXEL TRAIL/);
  assert.match(html, /PIXEL GRAVITY/);
  assert.match(html, /DUAL-HAND CONTROL/);
  assert.match(html, /PIXEL VANISH/);
  assert.match(html, /TOUCH TRAIL/);
  assert.match(html, /PINCH MAGNET/);
  assert.match(html, /PALM RIPPLE/);
  assert.match(html, /FINGER SPARKS/);
  assert.match(html, /AUTOMATIC GESTURE TRIGGERS/);
});
test("one-hand gestures create coloured camera-image fragments", () => {
  assert.match(cameraEngine, /maxNumHands:2/);
  assert.match(cameraEngine, /instance\.onResults\(results=>\{if\(active&&generation===trackingGeneration\)onResults\(results\)\}\)/);
  assert.match(cameraEngine, /await instance\.setOptions\(/);
  assert.match(cameraEngine, /function handData\(/);
  assert.match(cameraEngine, /function captureFragments\(/);
  assert.match(cameraEngine, /function spawnTrail\(/);
  assert.match(cameraEngine, /effectMode==='gravity'&&hand\.fist/);
  assert.match(cameraEngine, /effectMode==='explosion'/);
  assert.match(cameraEngine, /effectMode==='trail'/);
  assert.match(cameraEngine, /effectMode==='touch'/);
  assert.match(cameraEngine, /effectMode==='magnet'/);
  assert.match(cameraEngine, /effectMode==='ripple'/);
  assert.match(cameraEngine, /effectMode==='spark'/);
  assert.match(cameraEngine, /lastPinch/);
});
test("dual-hand control responds to changing hand distance", () => {
  assert.match(cameraEngine, /effectMode==='dual'&&detected\.length===2/);
  assert.match(cameraEngine, /sep-lastDistance/);
  assert.match(cameraEngine, /attractor=center/);
});
test("Pixel Vanish uses person segmentation and rebuilds saved image fragments", () => {
  assert.match(cameraEngine, /SelfieSegmentation/);
  assert.match(cameraEngine, /segmentationMask/);
  assert.match(cameraEngine, /function beginVanish\(reform\)/);
  assert.match(cameraEngine, /reform\?\'reforming\':\'vanishing\'/);
  assert.match(cameraEngine, /vanishState='gone'/);
  assert.match(cameraEngine, /if\(!reform\|\|!vanishParticles\.length\)/);
});
test("hand tracking remains opt-in to camera permission and has a graceful load failure", () => {
  assert.match(cameraEngine, /start\.addEventListener\('click'/);
  assert.match(cameraEngine, /@mediapipe\/hands@0\.4\.1675469240/);
  assert.match(cameraEngine, /@mediapipe\/selfie_segmentation@0\.1\.1675465747/);
  assert.match(cameraEngine, /unpkg\.com\/\@mediapipe\/hands@0\.4\.1675469240/);
  assert.match(cameraEngine, /unpkg\.com\/\@mediapipe\/selfie_segmentation@0\.1\.1675465747/);
  assert.match(cameraEngine, /Vision library load timed out/);
  assert.match(cameraEngine, /handLoader=null/);
  assert.match(cameraEngine, /segLoader=null/);
  assert.match(cameraEngine, /locateFile:file=>handsBase\+file/);
  assert.match(cameraEngine, /locateFile:file=>segmentationBase\+file/);
  assert.match(cameraEngine, /HAND TRACKING UNAVAILABLE/);
  assert.match(cameraEngine, /hands\.close\(\)/);
  assert.match(cameraEngine, /track\.stop\(\)/);
});
test("hand effects report real MediaPipe frame results instead of optimistic readiness", () => {
  assert.match(cameraEngine, /lastResultAt=performance\.now\(\)/);
  assert.match(cameraEngine, /MODEL LOADED · WAITING FOR FIRST CAMERA FRAME/);
  assert.match(cameraEngine, /MODEL NOT RESPONDING · CHECK NETWORK OR RELOAD/);
  assert.match(cameraEngine, /HAND DETECTED · /);
  assert.match(cameraEngine, /MODEL ACTIVE · NO HAND DETECTED/);
  assert.match(cameraEngine, /generation===trackingGeneration/);
  assert.match(cameraEngine, /frameLoopGeneration===generation/);
  assert.match(cameraEngine, /distance\(landmarks\[tip\],wrist\)>distance\(landmarks\[pips\[i\]\],wrist\)\*1\.12/);
});

test("Live Camera Studio is a dedicated source module shown in Code Workspace", () => {
  assert.match(html, /data-code-file="engines\/live-camera-studio\.js"/);
  assert.match(html, /<script src="\/engines\/live-camera-studio\.js"><\/script>/);
  assert.match(html, /fetchLiveSource\(name\)/);
  assert.match(cameraEngine, /data-camera-effect/);
  assert.match(html, /engines\/live-camera-studio\.js':'livecamera/);
  assert.match(html, /selectedMode==="livecamera"/);
});

test("AR Creative Studio is a separate selectable studio and source file", () => {
  assert.match(html, /AR CREATIVE STUDIO/);
  assert.match(html, /id="arCreativeStudio"/);
  assert.match(html, /data-code-file="engines\/ar-creative-studio\.js"/);
  assert.match(html, /<script src="\/engines\/ar-creative-studio\.js"><\/script>/);
  assert.match(html, /fetchLiveSource\(name\)/);
  assert.match(html, /selectedMode==="ar"/);
  assert.match(arEngine, /getUserMedia/);
  assert.match(arEngine, /start\.addEventListener\('click',startCamera\)/);
  assert.match(arEngine, /new Hands/);
  assert.match(arEngine, /new FaceMesh/);
  assert.match(arEngine, /new THREE\.WebGLRenderer/);
  assert.match(arEngine, /new THREE\.LineBasicMaterial/);
  assert.match(arEngine, /root\.dataset\.engineReady='true'/);
  assert.match(arEngine, /Pinch/);
  assert.match(arEngine, /Jupiter/);
});
test("AR source module parses independently", () => {
  assert.doesNotThrow(() => new vm.Script(arEngine, { filename: "ar-creative-studio.js" }));
});

test("AKVERSE Air Draw is an isolated studio with a separate Code Workspace engine", () => {
  assert.match(html, /AKVERSE AIR DRAW/);
  assert.match(html, /id="airDrawStudio"/);
  assert.match(html, /data-code-file="engines\/air-draw-studio\.js"/);
  assert.match(html, /<script src="\/engines\/air-draw-studio\.js"><\/script>/);
  assert.match(html, /fetchLiveSource\(name\)/);
  assert.match(html, /'engines\/air-draw-studio\.js':'airdraw'/);
  assert.match(html, /selectedMode==="airdraw"/);
  assert.match(airDrawEngine, /navigator\.mediaDevices\?\.getUserMedia/);
  assert.match(airDrawEngine, /tracker\.onResults\(handleResults\)/);
  assert.match(airDrawEngine, /function addPoint\(/);
  assert.match(airDrawEngine, /function nearStroke\(/);
  assert.match(airDrawEngine, /grabPoint=\{x:q\.x,y:q\.y\}/);
  assert.match(airDrawEngine, /const smoothed=\{x:grabPoint\.x\+\(q\.x-grabPoint\.x\)\*\.68/);
  assert.match(airDrawEngine, /lastPoint=null;held=nearStroke\(q\)/);
  assert.match(airDrawEngine, /airUndo/);
  assert.match(airDrawEngine, /airExport/);
  assert.match(airDrawEngine, /air3dToggle/);
});
test("Air Draw engine parses independently and stops camera tracks", () => {
  assert.doesNotThrow(() => new vm.Script(airDrawEngine, { filename: "air-draw-studio.js" }));
  assert.match(airDrawEngine, /getTracks\(\)\.forEach\(t=>t\.stop\(\)\)/);
});

test("all 17 studio launchers and external engines are present", () => {
  for (const [mode, launcher, engine] of [
    ["livecamera", "openAKLiveCamera", "live-camera-studio.js"],
    ["ar", "openAKARStudio", "ar-creative-studio.js"],
    ["airdraw", "openAKAirDraw", "air-draw-studio.js"],
    ["handframe", "openAKHandFrame", "hand-frame-studio.js"],
    ["rasengan", "openAKRasengan", "rasengan-studio.js"],
    ["particle-morph", "openAKParticleMorph", "particle-morph-studio.js"],
    ["crow-clone", "openAKCrowClone", "crow-clone-studio.js"],
    ["eye-vision", "openAKEyeVision", "eye-vision-studio.js"]
  ]) {
    assert.match(html, new RegExp('data-mode="' + mode + '"'));
    assert.match(html, new RegExp(launcher));
    assert.match(html, new RegExp('<script src="/engines/' + engine.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"></script>'));
    assert.match(serviceWorker, new RegExp('/engines/' + engine.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
  assert.ok(html.includes('<script type="module" src="/src/studios/crow-clone-engine.js"></script>'));
  assert.ok(serviceWorker.includes("/src/studios/crow-clone-engine.js"));
  assert.ok(html.includes("CALIBRATE DISAPPEAR SEAL"));
  assert.ok(html.includes("CALIBRATE RETURN SEAL"));
  assert.ok(crowEngine.includes("engine.beginDisappear"));
  assert.ok(crowEngine.includes("engine.beginReappear"));
  assert.doesNotThrow(() => new vm.Script(crowEngine, { filename: "crow-clone-studio.js" }));
  assert.ok(html.includes("exclusive-studio-router.js"));
});
test("raster state is cleared before a new studio render", () => {
  assert.match(html, /function render\(animate\)\{if\(!img\)return;stop\(\);rasterState=null;clearTouchState\(\)/);
});
test("Code Explorer binds saved edits to source versions and rejects stale preview baselines", () => {
  assert.match(html, /function savedEditKey\(name,hash\)/);
  assert.match(html, /function inspectSavedEdit\(name,hash\)/);
  assert.match(html, /const request=\+\+loadSequence/);
  assert.match(html, /LIVE SOURCE CHANGED · Reload index\.html before running/);
  assert.match(html, /SOURCE BUNDLE CHANGED · Reload the matching engine source/);
  assert.match(html, /event\.source!==window\.parent/);
  assert.match(html, /RESTORE OLDER EDIT/);
});

test("camera startup intent is invalidated on navigation and late streams are stopped", () => {
  assert.match(lifecycleRouter, /function cancelPendingCameraStarts\(\)/);
  assert.match(lifecycleRouter, /window\.__akverseCameraIntentGeneration=cameraGeneration/);
  assert.match(lifecycleRouter, /generation!==cameraGeneration/);
  assert.match(lifecycleRouter, /cameraStreams\.set\(generation,streams\)/);
  assert.match(lifecycleRouter, /stream\.getTracks\(\)\.forEach\(track=>track\.stop\(\)\)/);
  assert.match(lifecycleRouter, /cancelPendingCameraStarts\(\);\s*stopAllStudios\(\)/);
});

test("PWA manifest and offline shell entries exist", () => {
  assert.equal(manifest.name, "AKVERSE ASCII STUDIO");
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.some(icon => icon.src === "/icon.svg"));
  assert.match(serviceWorker, /akverse-ascii-studio-v70/);
  assert.match(serviceWorker, /'\/index\.html'/);
  assert.match(serviceWorker, /'\/manifest\.webmanifest'/);
});

test("Eye Vision is a permanent camera-free studio with automatic ASCII blinking", () => {
  assert.match(html, /data-mode="eye-vision"/);
  assert.match(html, /id="eyeVisionStudio"/);
  assert.match(html, /id="eyeCanvas"/);
  assert.match(html, /eye-vision-portrait.js/);
  assert.ok(eyePortrait.includes("data:image/jpeg;base64,"));
  assert.match(eyeEngine, /portrait\.naturalWidth/);
  assert.match(html, /NO CAMERA/);
  assert.ok(eyeEngine.includes("window.openAKEyeVision=()=>requestAnimationFrame(start)"));
  assert.match(eyeEngine, /requestAnimationFrame\(draw\)/);
  assert.match(eyeEngine, /blinkStart/);\n  assert.match(eyeEngine, /scheduleBlink/);\n  assert.match(eyeEngine, /function eyelid/);\n  assert.match(eyeEngine, /DOTTED|NATURAL DOT BLINK/);
  assert.doesNotMatch(eyeEngine, /getUserMedia|MediaPipe|navigator\.mediaDevices/);
  assert.doesNotThrow(() => new vm.Script(eyeEngine, { filename: "eye-vision-studio.js" }));
});
