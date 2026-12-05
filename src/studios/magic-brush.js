/* Studio renderer; dependencies are injected through runtime. */
export function createMagicBrushStudio(runtime) {
  if (!runtime || typeof runtime !== "object") throw new TypeError("A runtime dependency object is required.");
  const { $, ctx, lum, raf, img, source, canvas, mode, animation, frame, touchEvents, touchTrail, activePointer, addTouch, stop, clearTouchState, requestFrame, cancelFrame } = runtime;
  function magicBrush(cols,rows,data){
 const w=$('canvas').width,h=$('canvas').height,cw=w/cols,ch=h/rows,total=cols*rows;
 brushPoints=[];brushBase=document.createElement('canvas');brushBase.width=w;brushBase.height=h;const bc=brushBase.getContext('2d');
 bc.fillStyle='#030507';bc.fillRect(0,0,w,h);bc.font=Math.max(5,ch*1.08)+'px ui-monospace,monospace';bc.textBaseline='top';
 for(let i=0;i<total;i++){const p=i*4,v=lum(data[p],data[p+1],data[p+2]),glyph=chars[Math.min(chars.length-1,Math.floor((255-v)/256*chars.length))];if(glyph===' ')continue;const shade=Math.round(95+v*.62);bc.fillStyle='rgb('+shade+','+shade+','+shade+')';bc.fillText(glyph,i%cols*cw,Math.floor(i/cols)*ch)}
 brushOriginal=document.createElement('canvas');brushOriginal.width=w;brushOriginal.height=h;brushOriginal.getContext('2d').drawImage(img,0,0,w,h);
 $('status').textContent='Magic Brush · Move or touch to reveal the original photo';
 drawMagicBrush();
}
  return magicBrush;
}
