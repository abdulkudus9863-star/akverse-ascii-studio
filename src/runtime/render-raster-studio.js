/* Shared raster renderer; dependencies are injected through runtime. */
export function createRasterStudioRuntime(runtime) {
  if (!runtime || typeof runtime !== "object") throw new TypeError("A runtime dependency object is required.");
  const { $, ctx, lum, img, mode, animation, frame, touchEvents, touchTrail, activePointer, addTouch, stop, clearTouchState, requestFrame, cancelFrame, chars, motionPoint, magnetPoint, paintTouch, warpPortraitPixels, animationLabel, frameGap, animationStyle, easeOut, livingPointer, brushRadius, paintRasterFrame, rasterHasInteraction, document, performance, requestAnimationFrame, cancelAnimationFrame } = runtime;
  let raf = runtime.raf || 0;
  function renderRasterStudio(engine,cols,rows,data,animate){
 engine(cols,rows,data);
 const baseCanvas=document.createElement('canvas');baseCanvas.width=$('canvas').width;baseCanvas.height=$('canvas').height;
 baseCanvas.getContext('2d').drawImage($('canvas'),0,0);
 const duration=2600+(100-+$('speed').value)*15;
 runtime.rasterState={base:baseCanvas,w:baseCanvas.width,h:baseCanvas.height,started:performance.now(),duration,animate};
 paintRasterFrame(performance.now());
 $('status').textContent=({pixel:'Pixel Studio',sketch:'Sketch Studio',glitch:'Glitch Studio',halftone:'Halftone Studio',typography:'Typography Studio'}[mode]||'Studio')+' · '+(animate?animationLabel()+' animation':'Ready')+' · touch effects active';
}
  return renderRasterStudio;
}
