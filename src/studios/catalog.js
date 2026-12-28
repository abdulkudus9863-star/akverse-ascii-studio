/**
 * AKVERSE ASCII STUDIO — canonical 18-studio source catalog.
 *
 * This catalog describes the production studio inventory without changing
 * the production entry point. Core raster renderers are modular ES modules;
 * specialized interactive studios remain isolated browser engines under
 * /engines until their host/runtime contracts are migrated and browser-tested.
 */

export const STUDIO_CATALOG = Object.freeze([
  { id: "classic-ascii", name: "Classic ASCII", category: "core", source: "src/studios/classic-ascii.js", exportName: "createClassicAsciiStudio" },
  { id: "neon-particle", name: "Neon Particle", category: "core", source: "src/studios/neon-particle.js", exportName: "createNeonParticleStudio" },
  { id: "living-portrait", name: "Living Portrait", category: "core", source: "src/studios/living-portrait.js", exportName: "createLivingPortraitStudio" },
  { id: "magic-brush", name: "Magic Brush", category: "core", source: "src/studios/magic-brush.js", exportName: "createMagicBrushStudio" },
  { id: "pixel-studio", name: "Pixel Studio", category: "core", source: "src/studios/pixel-studio.js", exportName: "createPixelStudio" },
  { id: "sketch-studio", name: "Sketch Studio", category: "core", source: "src/studios/sketch-studio.js", exportName: "createSketchStudio" },
  { id: "glitch-studio", name: "Glitch Studio", category: "core", source: "src/studios/glitch-studio.js", exportName: "createGlitchStudio" },
  { id: "halftone-studio", name: "Halftone Studio", category: "core", source: "src/studios/halftone-studio.js", exportName: "createHalftoneStudio" },
  { id: "typography-studio", name: "Typography Studio", category: "core", source: "src/studios/typography-studio.js", exportName: "createTypographyStudio" },
  { id: "liquid-mosaic", name: "Liquid Mosaic", category: "core", source: "src/studios/liquid-mosaic.js", exportName: "createLiquidMosaicStudio" },
  { id: "live-camera", name: "Live Camera Studio", category: "specialized", source: "engines/live-camera-studio.js", camera: true, tracking: ["hands", "selfie-segmentation"] },
  { id: "ar-creative", name: "AR Creative Studio", category: "specialized", source: "engines/ar-creative-studio.js", camera: true, tracking: ["hands", "face"] },
  { id: "air-draw", name: "AKVERSE Air Draw", category: "specialized", source: "engines/air-draw-studio.js", camera: true, tracking: ["hands"] },
  { id: "hand-frame", name: "AKVERSE Hand Frame", category: "specialized", source: "engines/hand-frame-studio.js", camera: true, tracking: ["hands"] },
  { id: "rasengan", name: "AKVERSE Rasengan Studio", category: "specialized", source: "engines/rasengan-studio.js", camera: true, tracking: ["hands"] },
  { id: "particle-morph", name: "AKVERSE Particle Morph Studio", category: "specialized", source: "engines/particle-morph-studio.js", camera: true, tracking: ["hands"], renderer: "webgl" },
  { id: "crow-clone", name: "Crow Clone Studio", category: "specialized", source: "src/studios/crow-clone-engine.js", exportName: "createCrowCloneEngine", camera: true, tracking: ["hands", "selfie-segmentation"], renderer: "canvas2d" },
  { id: "eye-vision", name: "Eye Vision Studio", category: "specialized", source: "engines/eye-vision-studio.js", camera: false, renderer: "canvas2d", animation: "automatic-blink" }
]);

export const CORE_STUDIO_COUNT = STUDIO_CATALOG.filter((studio) => studio.category === "core").length;
export const SPECIALIZED_STUDIO_COUNT = STUDIO_CATALOG.filter((studio) => studio.category === "specialized").length;
export const TOTAL_STUDIO_COUNT = STUDIO_CATALOG.length;

export function getStudioById(id) {
  return STUDIO_CATALOG.find((studio) => studio.id === id) ?? null;
}
