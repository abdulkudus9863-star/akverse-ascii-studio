import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  STUDIO_CATALOG,
  CORE_STUDIO_COUNT,
  SPECIALIZED_STUDIO_COUNT,
  TOTAL_STUDIO_COUNT,
  getStudioById
} from "../src/studios/catalog.js";

test("catalog contains exactly eighteen uniquely identified studios", () => {
  assert.equal(TOTAL_STUDIO_COUNT, 18);
  assert.equal(STUDIO_CATALOG.length, 18);
  assert.equal(new Set(STUDIO_CATALOG.map((studio) => studio.id)).size, 18);
});

test("catalog preserves the ten core and eight specialized studio split", () => {
  assert.equal(CORE_STUDIO_COUNT, 10);
  assert.equal(SPECIALIZED_STUDIO_COUNT, 8);
  assert.equal(STUDIO_CATALOG.filter((studio) => studio.category === "core").length, 10);
  assert.equal(STUDIO_CATALOG.filter((studio) => studio.category === "specialized").length, 8);
});

test("every catalog entry maps to an existing source file", () => {
  for (const studio of STUDIO_CATALOG) {
    assert.ok(existsSync(new URL(`../${studio.source}`, import.meta.url)), `${studio.name} source should exist: ${studio.source}`);
  }
});

test("core catalog entries declare their renderer factory exports", () => {
  for (const studio of STUDIO_CATALOG.filter((entry) => entry.category === "core")) {
    assert.match(studio.exportName, /^create[A-Z].*Studio$/);
  }
});

test("specialized camera studios are explicitly marked as permission-based", () => {
  for (const studio of STUDIO_CATALOG.filter((entry) => entry.category === "specialized")) {
    if (studio.id === "eye-vision") assert.equal(studio.camera, false, "Eye Vision must not request camera access");
    else assert.equal(studio.camera, true, `${studio.name} should declare camera use`);
  }
});

test("studio lookup returns a matching entry or null", () => {
  assert.equal(getStudioById("classic-ascii")?.name, "Classic ASCII");
  assert.equal(getStudioById("not-a-real-studio"), null);
});

test("Crow Clone is registered as an isolated camera and segmentation studio", () => {
  const crow = getStudioById("crow-clone");
  assert.equal(crow?.name, "Crow Clone Studio");
  assert.equal(crow?.category, "specialized");
  assert.equal(crow?.camera, true);
  assert.deepEqual(crow?.tracking, ["hands", "selfie-segmentation"]);
  assert.equal(crow?.exportName, "createCrowCloneEngine");
});

test("Eye Vision is registered as an offline camera-free animated studio", () => {
  const eye = getStudioById("eye-vision");
  assert.equal(eye?.name, "Eye Vision Studio");
  assert.equal(eye?.camera, false);
  assert.equal(eye?.renderer, "canvas2d");
  assert.equal(eye?.animation, "automatic-blink");
  assert.equal(eye?.source, "engines/eye-vision-studio.js");
});
