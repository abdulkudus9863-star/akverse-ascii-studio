import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const serviceWorker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

test("all inline application scripts parse", () => {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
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
  assert.match(serviceWorker, /akverse-ascii-studio-v32/);
});


test("rendering a new studio clears stale raster state before any renderer runs", () => {
  assert.match(html, /function render\(animate\)\{if\(!img\)return;stop\(\);rasterState=null;clearTouchState\(\);frame=0;/);
  for (const mode of ["pixel", "sketch", "glitch", "halftone", "typography", "liquid"]) {
    assert.ok(html.includes("if(mode==='" + mode + "')renderRasterStudio"), "missing raster route: " + mode);
  }
});

test("Code Explorer restores edits only when their live source baseline matches", () => {
  assert.match(html, /function sourceHash\(source\)/);
  assert.match(html, /record\.sourceHash===hash/);
  assert.match(html, /savedEditKey\(selected,baselineHash\)/);
  assert.match(html, /original\[name\]=live/);
  assert.match(html, /LIVE SOURCE · OLDER EDITS PRESERVED/);
  assert.match(html, /RESTORE OLDER EDIT/);
  assert.match(html, /LIVE ENGINE CHANGED/);
  assert.match(html, /LIVE APP CHANGED/);
  assert.match(html, /SOURCE BUNDLE CHANGED/);
  assert.match(html, /SOURCE BUNDLE MISMATCH/);
  assert.match(html, /containerBaseHash\[name\]=sourceHash\(fetched\.container\)/);
});

test("postMessage source bundles establish their own source baseline", () => {
  assert.match(html, /messageSources\[name\]=source;original\[name\]=source/);
  assert.match(html, /hasOwn\(messageSources,'index\.html'\)/);
});
