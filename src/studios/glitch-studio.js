/* Studio renderer; dependencies are injected through runtime. */
export function createGlitchStudio(runtime) {
  if (!runtime || typeof runtime !== "object") throw new TypeError("A runtime dependency object is required.");
  const { $, ctx, source, lum, img, mode, animation, frame, touchEvents, touchTrail, activePointer, addTouch, stop, clearTouchState, requestFrame, cancelFrame, chars, motionPoint, magnetPoint, paintTouch, warpPortraitPixels, animationLabel, frameGap, animationStyle, easeOut, livingPointer, brushRadius, paintRasterFrame, rasterHasInteraction, document, performance, requestAnimationFrame, cancelAnimationFrame } = runtime;
  let raf = runtime.raf || 0;
  function glitchStudio(cols,rows,data){
 const c=$('canvas'),scale=c.width/cols;ctx.fillStyle='#07090c';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingEnabled=false;
 for(let y=0;y<rows;y+=Math.max(1,Math.round(3/scale))){const band=Math.max(1,Math.round(3/scale)),offset=Math.sin(y*1.7)*scale*2+(y%17===0?scale*8:0),sy=y*scale,sh=Math.min(c.height-sy,band*scale);ctx.drawImage(source,0,y,cols,Math.min(band,rows-y),offset,sy,c.width,sh);if(y%11===0){ctx.globalAlpha=.32;ctx.fillStyle='#ff315e';ctx.fillRect(offset+scale*2,sy,c.width*.7,Math.max(1,scale*.3));ctx.globalAlpha=1}}
 ctx.globalAlpha=.22;ctx.fillStyle='#4ce7ff';ctx.fillRect(scale*2,0,Math.max(1,scale*.4),c.height);ctx.globalAlpha=1;
}
  return glitchStudio;
}
