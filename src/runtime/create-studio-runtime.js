/**
 * Shared dependency contract for the modular studio renderers.
 * The host application supplies its existing DOM, canvas, animation and touch helpers.
 * This adapter deliberately does not create or mutate application state.
 */
const REQUIRED = [
  "$", "ctx", "lum", "img", "mode", "chars", "motionPoint", "magnetPoint",
  "paintTouch", "warpPortraitPixels", "animationLabel", "frameGap",
  "animationStyle", "easeOut", "livingPointer", "document", "performance",
  "requestAnimationFrame", "cancelAnimationFrame"
];

export function createStudioRuntime(host) {
  if (!host || typeof host !== "object") {
    throw new TypeError("The host application runtime must be an object.");
  }

  const missing = REQUIRED.filter((key) => host[key] == null);
  if (typeof host.$ !== "function") missing.push("$ (function)");
  if (typeof host.lum !== "function") missing.push("lum (function)");
  if (typeof host.motionPoint !== "function") missing.push("motionPoint (function)");
  if (typeof host.paintTouch !== "function") missing.push("paintTouch (function)");
  if (typeof host.warpPortraitPixels !== "function") missing.push("warpPortraitPixels (function)");
  if (typeof host.animationLabel !== "function") missing.push("animationLabel (function)");
  if (typeof host.easeOut !== "function") missing.push("easeOut (function)");
  if (missing.length) {
    throw new TypeError("Studio runtime is missing dependencies: " + [...new Set(missing)].join(", "));
  }

  return Object.freeze({
    ...host,
    raf: host.raf || 0,
    brushPoints: host.brushPoints || [],
    brushBase: host.brushBase || null,
    brushOriginal: host.brushOriginal || null,
    rasterState: host.rasterState || null
  });
}
