/* Studio renderer; dependencies are injected through runtime. */
export function createHalftoneStudio(runtime) {
  if (!runtime || typeof runtime !== "object") throw new TypeError("A runtime dependency object is required.");
  const { $, ctx, lum, img, mode, animation, frame, touchEvents, touchTrail, activePointer, addTouch, stop, clearTouchState, requestFrame, cancelFrame, chars, motionPoint, magnetPoint, paintTouch, warpPortraitPixels, animationLabel, frameGap, animationStyle, easeOut, livingPointer, brushRadius, paintRasterFrame, rasterHasInteraction, document, performance, requestAnimationFrame, cancelAnimationFrame } = runtime;
  let raf = runtime.raf || 0;
  function halftoneStudio(cols,rows,data){
 const c=$('canvas'),scale=c.width/cols,step=Math.max(2,Math.round(4/scale));ctx.fillStyle='#f0eee5';ctx.fillRect(0,0,c.width,c.height);
 for(let y=0;y<rows;y+=step)for(let x=0;x<cols;x+=step){const i=(y*cols+x)*4,v=lum(data[i],data[i+1],data[i+2]),radius=(1-v/255)*step*scale*.48;if(radius<.35)continue;ctx.beginPath();ctx.arc((x+step/2)*scale,(y+step/2)*scale,radius,0,Math.PI*2);ctx.fillStyle='#111512';ctx.fill()}
}
  return halftoneStudio;
}
