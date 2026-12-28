import test from "node:test";
import assert from "node:assert/strict";
import { createCrowCloneEngine } from "../src/studios/crow-clone-engine.js";

function fakeCanvas() {
  const canvas = { width: 1, height: 1 };
  const context = {
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    clearRect() {},
    drawImage() {},
    save() {},
    restore() {},
    fillRect() {},
    translate() {},
    rotate() {},
    scale() {},
    beginPath() {},
    ellipse() {},
    arc() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    closePath() {},
    fill() {},
    stroke() {},
    putImageData() {},
    getImageData(_x, _y, width, height) {
      const data = new Uint8ClampedArray(width * height * 4);
      for (let index = 0; index < data.length; index += 4) {
        data[index] = 255;
        data[index + 1] = 255;
        data[index + 2] = 255;
        data[index + 3] = 255;
      }
      return { data, width, height };
    }
  };
  canvas.getContext = () => context;
  return canvas;
}

test("Crow Clone requires a canvas and does not acquire camera permissions", () => {
  assert.throws(() => createCrowCloneEngine(), /requires a canvas/);
  const originalDocument = globalThis.document;
  globalThis.document = { createElement: () => fakeCanvas() };
  try {
    const engine = createCrowCloneEngine({ canvas: fakeCanvas() });
    assert.deepEqual(engine.getReadyState(), { hasFrame: false, hasMask: false, disposed: false });
    engine.dispose();
    assert.equal(engine.getReadyState().disposed, true);
  } finally {
    globalThis.document = originalDocument;
  }
});

test("Crow Clone requires both a camera frame and segmentation mask before transitions", () => {
  const originalDocument = globalThis.document;
  globalThis.document = { createElement: () => fakeCanvas() };
  try {
    const engine = createCrowCloneEngine({ canvas: fakeCanvas() });
    assert.equal(engine.beginDisappear(0), false);
    assert.equal(engine.updateFrame({ width: 8, height: 8 }, null), false);
    assert.equal(engine.beginDisappear(0), false);
    engine.dispose();
  } finally {
    globalThis.document = originalDocument;
  }
});

test("Crow Clone completes disappear and reappear transitions deterministically", () => {
  const originalDocument = globalThis.document;
  globalThis.document = { createElement: () => fakeCanvas() };
  try {
    const engine = createCrowCloneEngine({ canvas: fakeCanvas(), duration: 500, seed: 7 });
    assert.equal(engine.updateFrame({ width: 16, height: 16 }, fakeCanvas()), true);
    assert.equal(engine.beginDisappear(100), true);
    assert.equal(engine.getState(), "disappearing");
    assert.equal(engine.render(601), true);
    assert.equal(engine.getState(), "hidden");
    assert.equal(engine.beginDisappear(700), false);
    assert.equal(engine.beginReappear(700), true);
    assert.equal(engine.getState(), "reappearing");
    assert.equal(engine.render(1201), true);
    assert.equal(engine.getState(), "visible");
    engine.dispose();
  } finally {
    globalThis.document = originalDocument;
  }
});

test("Crow Clone clamps animation options and reset returns to visible state", () => {
  const originalDocument = globalThis.document;
  globalThis.document = { createElement: () => fakeCanvas() };
  try {
    const engine = createCrowCloneEngine({ canvas: fakeCanvas() });
    engine.setOptions({ duration: 1, density: 99 });
    engine.updateFrame({ width: 8, height: 8 }, fakeCanvas());
    engine.beginDisappear(0);
    engine.reset();
    assert.equal(engine.getState(), "visible");
    engine.dispose();
  } finally {
    globalThis.document = originalDocument;
  }
});
