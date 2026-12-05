/* Studio renderer; dependencies are injected through runtime. */
export function createLivingPortraitStudio(runtime) {
  if (!runtime || typeof runtime !== "object") throw new TypeError("A runtime dependency object is required.");
  const { $, ctx, lum, img, mode, animation, frame, touchEvents, touchTrail, activePointer, addTouch, stop, clearTouchState, requestFrame, cancelFrame, chars, motionPoint, magnetPoint, paintTouch, warpPortraitPixels, animationLabel, frameGap, animationStyle, easeOut, livingPointer, brushRadius, paintRasterFrame, rasterHasInteraction, document, performance, requestAnimationFrame, cancelAnimationFrame } = runtime;
  let raf = runtime.raf || 0;
  function livingAscii(cols,rows,data,animate){
 const w=$('canvas').width,h=$('canvas').height,cw=w/cols,ch=h/rows,total=cols*rows,started=performance.now(),duration=3600+(100-+$('speed').value)*10;let last=0,formed=false;
 const word='CODE',codePoints=[],codeSize=Math.max(18,Math.min(w*.16,h*.23));ctx.textBaseline='top';ctx.font='900 '+codeSize+'px ui-monospace,monospace';
 const wordWidth=ctx.measureText(word).width,wordX=(w-wordWidth)/2,wordY=(h-codeSize)/2;for(let i=0;i<word.length;i++)codePoints.push({x:wordX+ctx.measureText(word.slice(0,i)).width+codeSize*.22,y:wordY+codeSize*.12});
 function paint(time){const elapsed=time-started;ctx.fillStyle='#020503';ctx.fillRect(0,0,w,h);
  if(animate&&elapsed<1550){const q=easeOut(Math.min(1,elapsed/1250));ctx.font='900 '+codeSize+'px ui-monospace,monospace';for(let i=0;i<word.length;i++){const seed=(i*9301+49297)%233280/233280,angle=seed*6.28,dist=Math.max(w,h)*(.7+(1-q)*.5);ctx.globalAlpha=.25+.75*q;ctx.fillStyle='#83f58e';ctx.shadowBlur=16;ctx.shadowColor='#83f58e';ctx.fillText(word[i],codePoints[i].x+Math.cos(angle)*(1-q)*dist,codePoints[i].y+Math.sin(angle)*(1-q)*dist)}ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.fillStyle='#6b9c73';ctx.font='11px ui-monospace,monospace';ctx.fillText('AKVERSE ASCII STUDIO / INITIALIZING PORTRAIT',Math.max(12,w*.06),h*.78);return}
  const reveal=animate?Math.max(0,Math.min(1,(elapsed-1550)/1900)):1,breathe=$('livingBreathe').checked?1+.012*Math.sin(time*.00125):1,follow=$('livingFollow').checked&&livingPointer.active,shiftX=follow?(livingPointer.x-w/2)/w*w*.035:0,shiftY=follow?(livingPointer.y-h/2)/h*h*.035:0;
  ctx.save();ctx.translate(w/2+shiftX,h/2+shiftY);ctx.scale(breathe,breathe);ctx.translate(-w/2,-h/2);ctx.font=Math.max(5,ch*1.08)+'px ui-monospace,monospace';ctx.textBaseline='top';
  const cycle=(time-started)%5100,blink=$('livingBlink').checked&&cycle>4550&&cycle<4770,blinkQ=blink?Math.sin((cycle-4550)/220*Math.PI):0;
  for(let i=0;i<total;i++){const p=i*4,r=data[p],g=data[p+1],b=data[p+2],v=lum(r,g,b),glyph=chars[Math.min(chars.length-1,Math.floor((255-v)/256*chars.length))];if(glyph===' ')continue;const x=i%cols*cw,y=Math.floor(i/cols)*ch,eyeBand=Math.abs(y-h*.37)<h*.025&&Math.abs(x-w*.5)<w*.19;if(blink&&eyeBand&&Math.sin((x/w)*Math.PI)>blinkQ*.68)continue;const local=(.88+.12*Math.sin(time*.0018+i*.017))*(.84+v/255*.16);ctx.globalAlpha=reveal*local;ctx.fillStyle='rgb('+Math.round(Math.max(0,12+(r-12)*.9))+','+Math.round(Math.max(0,16+(g-16)*.9))+','+Math.round(Math.max(0,12+(b-12)*.9))+')';ctx.fillText(glyph,x,y)}
  ctx.globalAlpha=1;if(blink){ctx.fillStyle='rgba(131,245,142,'+(blinkQ*.18)+')';ctx.fillRect(w*.31,h*.36,w*.38,Math.max(2,h*.012))}ctx.restore();ctx.fillStyle='rgba(131,245,142,.22)';ctx.fillRect(0,(time*.025)%h,w,1)}
 function step(time){if(time-last<frameGap){raf=requestAnimationFrame(step);return}last=time;paint(time);if(!formed&&time-started>=duration){formed=true;$('status').textContent='Living Portrait · CODE formed · blink / breathe / cursor follow active'}raf=requestAnimationFrame(step)}
 if(animate)raf=requestAnimationFrame(step);else{paint(started+duration);raf=requestAnimationFrame(step)}
}
  livingAscii.stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
  return livingAscii;
}
