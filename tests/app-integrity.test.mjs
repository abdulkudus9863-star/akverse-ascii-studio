import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const serviceWorker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

test("all inline application scripts parse", () => {
  const scripts = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)];
  assert.ok(scripts.length >= 6, "expected the app's inline scripts");
  scripts.forEach(([_, source], index) => {
    assert.doesNotThrow(() => new vm.Script(source, { filename: "index-inline-" + index + ".js" }));
  });
});

test("ten studio cards are registered and the new renderer is routed", () => {
  const modes = [...html.matchAll(/data-mode="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(modes.length, 10);
  for (const mode of ["classic", "particle", "living", "brush", "pixel", "sketch", "glitch", "halftone", "typography", "liquid"]) {
    assert.ok(modes.includes(mode), "missing studio card: " + mode);
  }
  assert.match(html, /mode==='liquid'\\)renderRasterStudio\\(liquidMosaicStudio/);
  assert.match(html, /function liquidMosaicStudio\\(/);
  assert.match(html, /const modeOrder=\\[[^;]*'liquid'/);
});

test("Wave Sweep is wired into the shared formation animation", () => {
  assert.match(html, /data-animation="wave"/);
  assert.match(html, /animationStyle==='wave'/);
  assert.match(html, /wave:'Wave Sweep'/);
});

test("Chromatic Pulse is available to the shared touch renderer", () => {
  assert.match(html, /data-touch="chromatic"/);
  assert.match(html, /e\\.kind==='chromatic'/);
});

test("Code Workspace can inspect the Liquid Mosaic engine", () => {
  assert.match(html, /engines\\/liquid-mosaic\\.js/);
  assert.match(html, /liquidMosaicStudio/);
});

test("local image upload restrictions remain intact", () => {
  assert.match(html, /15\\*1024\\*1024/);
  assert.match(html, /image\\/\\(jpeg\\|png\\|webp\\)/);
  assert.match(html, /Loaded locally/);
});

test("service worker cache version is advanced for installed clients", () => {
  assert.match(serviceWorker, /akverse-ascii-studio-v32/);
});
