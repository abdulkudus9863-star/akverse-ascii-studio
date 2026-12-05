/* Studio renderer; dependencies are injected through runtime. */
export function createPixelStudio(runtime) {
  if (!runtime || typeof runtime !== "object") throw new TypeError("A runtime dependency object is required.");
  const { $, ctx, lum, img, mode, animation, frame, touchEvents, touchTrail, activePointer, addTouch, stop, clearTouchState, requestFrame, cancelFrame, chars, motionPoint, magnetPoint, paintTouch, warpPortraitPixels, animationLabel, frameGap, animationStyle, easeOut, livingPointer, brushRadius, paintRasterFrame, rasterHasInteraction, document, performance, requestAnimationFrame, cancelAnimationFrame } = runtime;
  let raf = runtime.raf || 0;
  function pixelStudio(cols,rows,data){
 const scale=$('canvas').width/cols,cell=Math.max(1,Math.round(scale));ctx.fillStyle='#080b09';ctx.fillRect(0,0,$('canvas').width,$('canvas').height);ctx.imageSmoothingEnabled=false;
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const i=(y*cols+x)*4,r=data[i],g=data[i+1],b=data[i+2],v=lum(r,g,b);ctx.fillStyle='rgb('+Math.round(r*v/Math.max(1,(r+g+b)/3)) +','+Math.round(g*v/Math.max(1,(r+g+b)/3))+','+Math.round(b*v/Math.max(1,(r+g+b)/3))+')';ctx.fillRect(Math.floor(x*scale),Math.floor(y*scale),Math.ceil(scale),Math.ceil(scale))}
}
  return pixelStudio;
}
