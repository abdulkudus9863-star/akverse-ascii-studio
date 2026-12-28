/**
 * AKVERSE ASCII STUDIO — Crow Clone VFX core.
 *
 * Rendering-only engine. The host supplies a live video frame and a same-size
 * person-segmentation mask. No camera is opened and no network request is made
 * by this module. This separation keeps camera permissions and model lifecycle
 * under the owning studio controller.
 */

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function drawCrow(ctx, x, y, scale, angle, opacity, wing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.globalAlpha = opacity;
  ctx.fillStyle = "#080a09";
  ctx.strokeStyle = "#252a26";
  ctx.lineWidth = 0.8;

  // Compact body and head.
  ctx.beginPath();
  ctx.ellipse(0, 0, 7.2, 3.1, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(5.2, -2.1, 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Beak.
  ctx.beginPath();
  ctx.moveTo(7, -2.2);
  ctx.lineTo(11, -1.2);
  ctx.lineTo(7, -0.5);
  ctx.closePath();
  ctx.fill();

  // Animated swept wings.
  const lift = Math.sin(wing) * 5.2;
  ctx.beginPath();
  ctx.moveTo(-1, -1);
  ctx.quadraticCurveTo(-4, -10 - lift, -12, -13 - lift);
  ctx.quadraticCurveTo(-10, -4 - lift * 0.35, -5, 1);
  ctx.quadraticCurveTo(-2, 4, 3, 1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.quadraticCurveTo(-7, 8 + lift, -14, 11 + lift);
  ctx.quadraticCurveTo(-10, 3 + lift * 0.3, -4, -1);
  ctx.closePath();
  ctx.fill();

  // Tail feathers.
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-14, -4);
  ctx.lineTo(-10, 1);
  ctx.lineTo(-15, 5);
  ctx.lineTo(-5, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function makeRng(seed) {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * @param {{canvas: HTMLCanvasElement, duration?: number, density?: number, seed?: number}} options
 */
export function createCrowCloneEngine(options = {}) {
  const { canvas } = options;
  if (!canvas || typeof canvas.getContext !== "function") {
    throw new TypeError("createCrowCloneEngine requires a canvas element");
  }

  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("2D canvas rendering is unavailable");

  const duration = clamp(Number(options.duration) || 1800, 500, 6000);
  const density = clamp(Number(options.density) || 1, 0.35, 2.5);
  const random = makeRng(Number(options.seed) || 0xA17C0DE);
  const frameCanvas = makeCanvas(1, 1);
  const frameCtx = frameCanvas.getContext("2d", { willReadFrequently: true });
  const personCanvas = makeCanvas(1, 1);
  const personCtx = personCanvas.getContext("2d");
  const backgroundCanvas = makeCanvas(1, 1);
  const backgroundCtx = backgroundCanvas.getContext("2d");
  const maskCanvas = makeCanvas(1, 1);
  const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
  let particles = [];
  let state = "visible";
  let transitionStart = 0;
  let lastFrame = 0;
  let disposed = false;
  let hasFrame = false;
  let hasMask = false;
  let frameWidth = 0;
  let frameHeight = 0;
  let optionsLive = { duration, density };

  function resize(width, height) {
    if (width === frameWidth && height === frameHeight) return;
    frameWidth = width;
    frameHeight = height;
    canvas.width = width;
    canvas.height = height;
    for (const layer of [frameCanvas, personCanvas, backgroundCanvas, maskCanvas]) {
      layer.width = width;
      layer.height = height;
    }
    particles = [];
    state = "visible";
  }

  /**
   * Supply a current camera frame and a segmentation mask. The mask must be
   * opaque white for the person and black/transparent for the background.
   * Inputs are copied synchronously; callers may reuse their canvases.
   */
  function updateFrame(videoFrame, segmentationMask) {
    if (disposed) return false;
    if (!videoFrame || !(videoFrame.videoWidth || videoFrame.width) || !(videoFrame.videoHeight || videoFrame.height)) return false;
    const width = videoFrame.videoWidth || videoFrame.width;
    const height = videoFrame.videoHeight || videoFrame.height;
    if (!width || !height) return false;
    resize(width, height);

    frameCtx.clearRect(0, 0, width, height);
    frameCtx.drawImage(videoFrame, 0, 0, width, height);
    hasFrame = true;

    if (!segmentationMask) {
      hasMask = false;
      return false;
    }

    // MediaPipe's segmentationMask is an opaque grayscale image, not an
    // alpha mask. Convert its luminance to alpha before compositing; drawing
    // it directly with destination-out would incorrectly erase the whole frame.
    const maskWidth = segmentationMask.videoWidth || segmentationMask.width || width;
    const maskHeight = segmentationMask.videoHeight || segmentationMask.height || height;
    if (maskCanvas.width !== maskWidth || maskCanvas.height !== maskHeight) {
      maskCanvas.width = maskWidth;
      maskCanvas.height = maskHeight;
    }
    maskCtx.clearRect(0, 0, maskWidth, maskHeight);
    maskCtx.drawImage(segmentationMask, 0, 0, maskWidth, maskHeight);
    const maskPixels = maskCtx.getImageData(0, 0, maskWidth, maskHeight);
    for (let index = 0; index < maskPixels.data.length; index += 4) {
      const confidence = maskPixels.data[index];
      maskPixels.data[index] = 255;
      maskPixels.data[index + 1] = 255;
      maskPixels.data[index + 2] = 255;
      maskPixels.data[index + 3] = confidence;
    }
    maskCtx.putImageData(maskPixels, 0, 0);

    backgroundCtx.clearRect(0, 0, width, height);
    backgroundCtx.drawImage(frameCanvas, 0, 0);
    backgroundCtx.save();
    backgroundCtx.globalCompositeOperation = "destination-out";
    backgroundCtx.drawImage(maskCanvas, 0, 0, width, height);
    backgroundCtx.restore();

    personCtx.clearRect(0, 0, width, height);
    personCtx.drawImage(frameCanvas, 0, 0);
    personCtx.save();
    personCtx.globalCompositeOperation = "destination-in";
    personCtx.drawImage(maskCanvas, 0, 0, width, height);
    personCtx.restore();
    hasMask = true;
    return true;
  }

  function samplePersonParticles(fromOutside = false) {
    if (!hasMask || !frameWidth || !frameHeight) return [];
    const sampleStep = Math.max(5, Math.round(Math.sqrt((frameWidth * frameHeight) / (1700 * density))));
    const pixels = personCtx.getImageData(0, 0, frameWidth, frameHeight).data;
    const next = [];
    for (let y = 0; y < frameHeight; y += sampleStep) {
      for (let x = 0; x < frameWidth; x += sampleStep) {
        const index = (y * frameWidth + x) * 4;
        const alpha = pixels[index + 3];
        if (alpha < 48) continue;
        const targetX = x + sampleStep * 0.5;
        const targetY = y + sampleStep * 0.5;
        const angle = random() * Math.PI * 2;
        const radius = Math.max(frameWidth, frameHeight) * (0.42 + random() * 0.45);
        next.push({
          x: fromOutside ? frameWidth * 0.5 + Math.cos(angle) * radius : targetX,
          y: fromOutside ? frameHeight * 0.5 + Math.sin(angle) * radius : targetY,
          targetX,
          targetY,
          color: `rgba(${pixels[index]},${pixels[index + 1]},${pixels[index + 2]},${alpha / 255})`,
          size: sampleStep,
          angle: Math.atan2(Math.sin(angle), Math.cos(angle)),
          phase: random() * Math.PI * 2
        });
      }
    }
    return next;
  }

  function beginDisappear(now = performance.now()) {
    if (disposed || !hasFrame || !hasMask || state === "disappearing" || state === "hidden") return false;
    particles = samplePersonParticles(false).map((particle) => ({
      ...particle,
      startX: particle.x,
      startY: particle.y,
      driftX: (random() - 0.5) * frameWidth * 0.85,
      driftY: (random() - 0.5) * frameHeight * 0.8 - frameHeight * 0.18,
      orbit: (random() - 0.5) * 1.8
    }));
    transitionStart = now;
    state = "disappearing";
    return true;
  }

  function beginReappear(now = performance.now()) {
    if (disposed || !hasFrame || !hasMask || state === "reappearing" || state === "visible") return false;
    particles = samplePersonParticles(true);
    transitionStart = now;
    state = "reappearing";
    return true;
  }

  function drawBackground() {
    ctx.clearRect(0, 0, frameWidth, frameHeight);
    if (hasFrame) ctx.drawImage(state === "visible" ? frameCanvas : backgroundCanvas, 0, 0);
  }

  function drawParticles(progress, disappearing) {
    const t = easeInOutCubic(progress);
    const now = lastFrame / 1000;
    for (const particle of particles) {
      let x;
      let y;
      let opacity;
      if (disappearing) {
        const flight = t;
        x = particle.startX + particle.driftX * flight;
        y = particle.startY + particle.driftY * flight + Math.sin(now * 5 + particle.phase) * 12 * flight;
        opacity = 1 - clamp((progress - 0.62) / 0.38, 0, 1);
      } else {
        x = particle.x + (particle.targetX - particle.x) * t;
        y = particle.y + (particle.targetY - particle.y) * t;
        opacity = clamp(progress * 2.4, 0, 1);
      }
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = particle.color;
      ctx.fillRect(x, y, particle.size, particle.size);
      ctx.restore();
    }
  }

  function drawCrows(progress, disappearing) {
    const count = clamp(Math.round(44 * density), 18, 96);
    const t = easeInOutCubic(progress);
    const time = lastFrame / 1000;
    const dimension = Math.max(frameWidth, frameHeight);
    for (let index = 0; index < count; index++) {
      const particle = particles.length
        ? particles[Math.min(particles.length - 1, Math.floor((index / count) * particles.length))]
        : null;
      let x;
      let y;
      let angle;
      if (particle && disappearing) {
        const dx = particle.startX - frameWidth * 0.5;
        const dy = particle.startY - frameHeight * 0.46;
        const length = Math.max(1, Math.hypot(dx, dy));
        const direction = Math.atan2(dy, dx) + Math.sin(index * 1.7) * 0.42;
        const travel = dimension * (0.18 + t * 0.9);
        x = particle.startX + Math.cos(direction) * travel;
        y = particle.startY + Math.sin(direction) * travel;
        angle = direction + Math.sin(time * 2 + index) * 0.12;
      } else if (particle) {
        x = particle.x + (particle.targetX - particle.x) * t;
        y = particle.y + (particle.targetY - particle.y) * t;
        angle = Math.atan2(particle.targetY - particle.y, particle.targetX - particle.x);
      } else {
        const phase = index / count;
        const direction = phase * Math.PI * 2 + time * (disappearing ? 0.55 : -0.42);
        const radius = dimension * (disappearing ? 0.08 + t * 0.9 : 0.08 + (1 - t) * 0.9);
        x = frameWidth * 0.5 + Math.cos(direction) * radius;
        y = frameHeight * 0.46 + Math.sin(direction * 1.7) * radius * 0.68;
        angle = direction;
      }
      const scale = 0.62 + (index % 5) * 0.13;
      const opacity = disappearing
        ? clamp((progress - 0.04) * 2.6, 0, 0.98)
        : clamp((1 - progress) * 2.4, 0, 0.98);
      drawCrow(ctx, x, y, scale, angle, opacity, time * 9 + index * 0.73);
    }
  }

  function render(now = performance.now()) {
    if (disposed || !hasFrame) return false;
    lastFrame = now;
    drawBackground();

    if (state === "visible") {
      ctx.drawImage(personCanvas, 0, 0);
      return true;
    }

    const progress = clamp((now - transitionStart) / optionsLive.duration, 0, 1);
    if (state === "disappearing") {
      drawParticles(progress, true);
      drawCrows(progress, true);
      if (progress >= 1) {
        state = "hidden";
        particles = [];
      }
    } else if (state === "hidden") {
      // All birds have left the frame; keep only the clean live background.
    } else if (state === "reappearing") {
      drawCrows(progress, false);
      drawParticles(progress, false);
      if (progress >= 1) {
        state = "visible";
        particles = [];
        ctx.drawImage(personCanvas, 0, 0);
      }
    }
    return true;
  }

  function setOptions(next = {}) {
    if (Number.isFinite(next.duration)) optionsLive.duration = clamp(next.duration, 500, 6000);
    if (Number.isFinite(next.density)) optionsLive.density = clamp(next.density, 0.35, 2.5);
  }

  function reset() {
    particles = [];
    state = "visible";
    transitionStart = 0;
  }

  function dispose() {
    disposed = true;
    particles = [];
    for (const layer of [frameCanvas, personCanvas, backgroundCanvas]) {
      layer.width = 1;
      layer.height = 1;
    }
  }

  return Object.freeze({
    updateFrame,
    beginDisappear,
    beginReappear,
    render,
    setOptions,
    reset,
    dispose,
    getState: () => state,
    getParticleCount: () => particles.length,
    getReadyState: () => ({ hasFrame, hasMask, disposed })
  });
}

// Browser bridge for the classic studio controller; the module remains directly testable.
if (typeof window !== "undefined") window.AKCreateCrowCloneEngine = createCrowCloneEngine;
