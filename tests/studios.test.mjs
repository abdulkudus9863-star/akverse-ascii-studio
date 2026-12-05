import test from "node:test";
import assert from "node:assert/strict";

import { createClassicAsciiStudio } from "../src/studios/classic-ascii.js";
import { createNeonParticleStudio } from "../src/studios/neon-particle.js";
import { createLivingPortraitStudio } from "../src/studios/living-portrait.js";
import { createMagicBrushStudio } from "../src/studios/magic-brush.js";
import { createPixelStudio } from "../src/studios/pixel-studio.js";
import { createSketchStudio } from "../src/studios/sketch-studio.js";
import { createGlitchStudio } from "../src/studios/glitch-studio.js";
import { createHalftoneStudio } from "../src/studios/halftone-studio.js";
import { createTypographyStudio } from "../src/studios/typography-studio.js";
import { createLiquidMosaicStudio } from "../src/studios/liquid-mosaic.js";
import { createRasterStudioRuntime } from "../src/runtime/render-raster-studio.js";
import { createStudioRuntime } from "../src/runtime/create-studio-runtime.js";

const noop = () => {};
function makeContext() {
  const target = {
    measureText: (text) => ({ width: String(text).length * 8 }),
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h })
  };
  return new Proxy(target, { get: (o, k) => k in o ? o[k] : noop, set: (o, k, v) => (o[k] = v, true) });
}
function makeRuntime(overrides = {}) {
  const ctx = makeContext();
  const canvas = {
    width: 640, height: 480,
    getContext: () => makeContext()
  };
  const els = new Map([
    ["canvas", canvas],
    ["speed", { value: "50" }],
    ["color", { value: "85" }],
    ["shift", { checked: false }],
    ["livingBlink", { checked: true }],
    ["livingBreathe", { checked: true }],
    ["livingFollow", { checked: true }],
    ["status", { textContent: "" }]
  ]);
  const rafQueue = [];
  const cancelledFrames = [];
  let rafId = 0;
  const runtime = {
    $: (id) => els.get(id) || { value: "50", checked: false, textContent: "" },
    ctx, source: { width: 4, height: 4 }, img: { width: 640, height: 480 }, mode: "classic",
    lum: (r, g, b) => (r + g + b) / 3,
    chars: "@%#*+=-:. ",
    motionPoint: (x, y) => ({ x, y, alpha: 1 }),
    magnetPoint: (x, y) => ({ x, y }),
    paintTouch: noop, warpPortraitPixels: noop,
    animationLabel: () => "Fly In", frameGap: 32, animationStyle: "fly",
    easeOut: (t) => 1 - Math.pow(1 - t, 3),
    livingPointer: { x: 320, y: 240, active: true },
    brushPoints: [], brushBase: null, brushOriginal: null, brushRadius: 105,
    drawMagicBrush: noop, rasterState: null,
    paintRasterFrame: noop, rasterHasInteraction: () => false,
    performance: { now: () => 1000 },
    requestAnimationFrame: (fn) => (rafQueue.push(fn), ++rafId),
    cancelAnimationFrame: (id) => cancelledFrames.push(id),
    document: { createElement: () => ({ width: 0, height: 0, getContext: () => makeContext() }) },
    stop: noop, clearTouchState: noop, addTouch: noop,
    ...overrides
  };
  runtime.cancelledFrames = cancelledFrames;
  runtime.tick = () => { const fn = rafQueue.shift(); if (fn) fn(1100); };
  return runtime;
}

const data = new Uint8ClampedArray(4 * 4 * 4).fill(180);
const cases = [
  ["classic ASCII", createClassicAsciiStudio, (render) => render(4, 4, data, false)],
  ["neon particles", createNeonParticleStudio, (render, rt) => { render(4, 4, data, false); rt.tick(); }],
  ["living portrait", createLivingPortraitStudio, (render) => render(4, 4, data, false)],
  ["magic brush", createMagicBrushStudio, (render) => render(4, 4, data)],
  ["pixel studio", createPixelStudio, (render) => render(4, 4, data)],
  ["sketch studio", createSketchStudio, (render) => render(4, 4, data)],
  ["glitch studio", createGlitchStudio, (render) => render(4, 4, data)],
  ["halftone studio", createHalftoneStudio, (render) => render(4, 4, data)],
  ["typography studio", createTypographyStudio, (render) => render(4, 4, data)]
];

for (const [name, factory, run] of cases) {
  test(name + " constructs and renders with the host contract", () => {
    const rt = makeRuntime();
    const render = factory(rt);
    assert.equal(typeof render, "function");
    assert.doesNotThrow(() => run(render, rt));
  });
}

test("shared raster wrapper captures a raster frame", () => {
  const rt = makeRuntime({ mode: "pixel" });
  const renderRaster = createRasterStudioRuntime(rt);
  assert.doesNotThrow(() => renderRaster(() => {}, 4, 4, data, false));
  assert.equal(rt.rasterState.w, 640);
  assert.equal(rt.rasterState.h, 480);
});

test("runtime contract rejects missing host dependencies", () => {
  assert.throws(() => createStudioRuntime({}), /missing dependencies/i);
});

test("runtime contract accepts a complete host dependency set", () => {
  const rt = makeRuntime();
  assert.doesNotThrow(() => createStudioRuntime(rt));
});

test("animated studio renderers expose cleanup for their active frame", () => {
  for (const [name, factory] of [
    ["classic ASCII", createClassicAsciiStudio],
    ["neon particles", createNeonParticleStudio],
    ["living portrait", createLivingPortraitStudio]
  ]) {
    const rt = makeRuntime();
    const render = factory(rt);
    render(4, 4, data, false);
    assert.equal(typeof render.stop, "function", name + " should expose stop()");
    render.stop();
    assert.ok(rt.cancelledFrames.length > 0, name + " should cancel its pending animation frame");
  }
});
