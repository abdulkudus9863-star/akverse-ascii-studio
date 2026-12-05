/* Studio renderer; dependencies are injected through runtime. */
export function createSketchStudio(runtime) {
  if (!runtime || typeof runtime !== "object") throw new TypeError("A runtime dependency object is required.");
  const { $, ctx, lum, img, mode, animation, frame, touchEvents, touchTrail, activePointer, addTouch, stop, clearTouchState, requestFrame, cancelFrame, chars, motionPoint, magnetPoint, paintTouch, warpPortraitPixels, animationLabel, frameGap, animationStyle, easeOut, livingPointer, brushRadius, paintRasterFrame, rasterHasInteraction, document, performance, requestAnimationFrame, cancelAnimationFrame } = runtime;
  let raf = runtime.raf || 0;
  function sketchStudio(cols,rows,data){
 const scale=$('canvas').width/cols;ctx.fillStyle='#e7e5dc';ctx.fillRect(0,0,$('canvas').width,$('canvas').height);
 const gray=new Float32Array(cols*rows);for(let i=0;i<gray.length;i++)gray[i]=.2126*data[i*4]+.7152*data[i*4+1]+.0722*data[i*4+2];
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const at=y*cols+x,l=gray[at],left=gray[y*cols+Math.max(0,x-1)],right=gray[y*cols+Math.min(cols-1,x+1)],up=gray[Math.max(0,y-1)*cols+x],down=gray[Math.min(rows-1,y+1)*cols+x],edge=Math.min(110,Math.hypot(right-left,down-up)*.9),tone=Math.max(25,Math.min(245,245-l*.78-edge));ctx.fillStyle='rgb('+tone+','+tone+','+Math.max(0,tone-5)+')';ctx.fillRect(Math.floor(x*scale),Math.floor(y*scale),Math.ceil(scale),Math.ceil(scale))}
 ctx.globalAlpha=.09;ctx.strokeStyle='#55514a';ctx.lineWidth=Math.max(.5,scale*.035);for(let y=0;y<$('canvas').height;y+=Math.max(5,scale*3)){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo($('canvas').width,y+Math.sin(y)*2);ctx.stroke()}ctx.globalAlpha=1;
}
  return sketchStudio;
}
