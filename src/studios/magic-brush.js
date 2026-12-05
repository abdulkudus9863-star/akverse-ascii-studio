/* Studio renderer; dependencies are injected through runtime. */
export function createMagicBrushStudio(runtime) {
  if (!runtime || typeof runtime !== "object") throw new TypeError("A runtime dependency object is required.");
  const { $, ctx, lum, img, mode, animation, frame, touchEvents, touchTrail, activePointer, addTouch, stop, clearTouchState, requestFrame, cancelFrame, chars, motionPoint, magnetPoint, paintTouch, warpPortraitPixels, animationLabel, frameGap, animationStyle, easeOut, livingPointer, brushRadius, paintRasterFrame, rasterHasInteraction, document, performance, requestAnimationFrame, cancelAnimationFrame } = runtime;
  let raf = runtime.raf || 0;
  function magicBrush(cols,rows,data){
 const w=$('canvas').width,h=$('canvas').height,cw=w/cols,ch=h/rows,total=cols*rows;
 runtime.brushPoints=[];runtime.brushBase=document.createElement('canvas');runtime.brushBase.width=w;runtime.brushBase.height=h;const bc=runtime.brushBase.getContext('2d');
 bc.fillStyle='#030507';bc.fillRect(0,0,w,h);bc.font=Math.max(5,ch*1.08)+'px ui-monospace,monospace';bc.textBaseline='top';
 for(let i=0;i<total;i++){const p=i*4,v=lum(data[p],data[p+1],data[p+2]),glyph=chars[Math.min(chars.length-1,Math.floor((255-v)/256*chars.length))];if(glyph===' ')continue;const shade=Math.round(95+v*.62);bc.fillStyle='rgb('+shade+','+shade+','+shade+')';bc.fillText(glyph,i%cols*cw,Math.floor(i/cols)*ch)}
 runtime.brushOriginal=document.createElement('canvas');runtime.brushOriginal.width=w;runtime.brushOriginal.height=h;runtime.brushOriginal.getContext('2d').drawImage(img,0,0,w,h);
 $('status').textContent='Magic Brush · Move or touch to reveal the original photo';
 runtime.drawMagicBrush();
}
  return magicBrush;
}
