/* Studio renderer; dependencies are injected through runtime. */
export function createLiquidMosaicStudio(runtime) {
  if (!runtime || typeof runtime !== "object") throw new TypeError("A runtime dependency object is required.");
  const { $, ctx, lum } = runtime;
  function liquidMosaicStudio(cols, rows, data) {
    const c = $("canvas");
    const scale = c.width / cols;
    const density = +$("density").value;
    const step = Math.max(2, Math.round(9 - density / 24));
    ctx.fillStyle = "#050806";
    ctx.fillRect(0, 0, c.width, c.height);
    for (let y = 0; y < rows; y += step) {
      for (let x = 0; x < cols; x += step) {
        const sx = Math.min(cols - 1, x + Math.floor(step / 2));
        const sy = Math.min(rows - 1, y + Math.floor(step / 2));
        const i = (sy * cols + sx) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const v = lum(r, g, b), mix = 0.16 + (v / 255) * 0.2;
        const rr = Math.round(r * (1 - mix) + 28 * mix);
        const gg = Math.round(g * (1 - mix) + 190 * mix);
        const bb = Math.round(b * (1 - mix) + 132 * mix);
        const tile = step * scale * 0.86;
        const px = x * scale + (step * scale - tile) / 2;
        const py = y * scale + (step * scale - tile) / 2;
        const radius = Math.min(tile * 0.34, scale * 1.8);
        ctx.fillStyle = "rgb(" + rr + "," + gg + "," + bb + ")";
        if (typeof ctx.roundRect === "function") {
          ctx.beginPath();
          ctx.roundRect(px, py, tile, tile, radius);
          ctx.fill();
        } else {
          ctx.fillRect(px, py, tile, tile);
        }
        if (v > 180) {
          ctx.globalAlpha = 0.16;
          ctx.fillStyle = "#eaffef";
          ctx.fillRect(px + tile * 0.18, py + tile * 0.16, tile * 0.22, Math.max(1, scale * 0.4));
          ctx.globalAlpha = 1;
        }
      }
    }
  }
  return liquidMosaicStudio;
}
