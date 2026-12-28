/* AKVERSE ASCII STUDIO — Eye Vision portrait animation.
   User-approved portrait converted to a monochrome dot-halftone image.
   Entirely local; no camera, tracking, upload, or remote image request. */
(()=>{'use strict';
 if(window.__akEyeVisionLoaded)return;
 window.__akEyeVisionLoaded=true;
 const $=id=>document.getElementById(id);
 let raf=0,active=false,startAt=0,ctx=null,canvas=null,lastBlink=0,blinkStart=-1;
 const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const portrait=new Image();portrait.src=window.AK_EYE_PORTRAIT_DATA||'';
 function stop(){active=false;if(raf)cancelAnimationFrame(raf);raf=0}
 function start(){
  if(active)return;
  canvas=$('eyeCanvas');if(!canvas)return;
  ctx=canvas.getContext('2d');if(!ctx)return;
  active=true;startAt=performance.now();lastBlink=startAt+1200;blinkStart=-1;
  $('eyeStatus').textContent='EYE VISION ACTIVE · PORTRAIT ANIMATION';
  resize();draw(performance.now());
 }
 function resize(){
  if(!canvas||!ctx)return;
  const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);
  canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function blinkAmount(now,elapsed){
  if(!reduced&&blinkStart<0&&now-lastBlink>4200+Math.sin(elapsed*.4)*500)blinkStart=now;
  if(blinkStart<0)return 0;
  const t=(now-blinkStart)/360;
  if(t>=1){blinkStart=-1;lastBlink=now;return 0}
  return Math.sin(Math.PI*t);
 }
 function lid(x,y,w,h,amount){
  if(amount<=.02)return;
  ctx.save();
  // The dark lid sweeps over the photographed iris and sclera, then leaves a fine closed lash line.
  const coverH=Math.max(1.5,h*amount);
  ctx.fillStyle='rgba(2,3,3,'+(.92*amount)+')';
  ctx.beginPath();ctx.ellipse(x,y,w/2,coverH/2,0,0,Math.PI*2);ctx.fill();
  if(amount>.72){
   ctx.strokeStyle='rgba(220,220,216,'+((amount-.72)*2.1)+')';
   ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(x-w*.48,y);ctx.quadraticCurveTo(x,y-2.5,x+w*.48,y);ctx.stroke();
   ctx.fillStyle='#c9c8c3';
   for(let i=-5;i<=5;i++){const px=x+i*w*.075;ctx.beginPath();ctx.arc(px,y-1.3,0.65,0,Math.PI*2);ctx.fill()}
  }
  ctx.restore();
 }
 function draw(now){
  if(!active)return;
  const w=canvas.clientWidth||canvas.width,h=canvas.clientHeight||canvas.height;
  const elapsed=(now-startAt)/1000;
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#020303';ctx.fillRect(0,0,w,h);
  if(portrait.complete&&portrait.naturalWidth){
   const scale=Math.min(w/portrait.naturalWidth,h/portrait.naturalHeight);
   const dw=portrait.naturalWidth*scale,dh=portrait.naturalHeight*scale,ox=(w-dw)/2,oy=(h-dh)/2;
   ctx.imageSmoothingEnabled=true;ctx.drawImage(portrait,ox,oy,dw,dh);
   const b=blinkAmount(now,elapsed);
   // Eye positions are relative to the supplied 288 × 190 portrait source.
   lid(86/288*dw+ox,54/190*dh+oy,39/288*dw,17/190*dh,b);
   lid(194/288*dw+ox,57/190*dh+oy,47/288*dw,18/190*dh,b);
   // Gentle image-wide shimmer keeps the halftone alive without shifting the face.
   if(!reduced){ctx.fillStyle='rgba(220,220,220,'+(0.012+Math.sin(elapsed*1.2)*.006)+')';ctx.fillRect(ox,oy,dw,dh)}
  }else{
   ctx.fillStyle='#aaa';ctx.font='12px monospace';ctx.fillText('LOADING EYE VISION…',18,30);
  }
  if(!reduced)raf=requestAnimationFrame(draw);
 }
 window.AKStartEyeVision=start;window.AKStopEyeVision=stop;
 window.openAKEyeVision=()=>requestAnimationFrame(start);
 $('eyeBack')?.addEventListener('click',stop);
 $('eyeStop')?.addEventListener('click',()=>{stop();$('eyeStatus').textContent='ANIMATION PAUSED'});
 $('eyePlay')?.addEventListener('click',start);
 window.addEventListener('resize',()=>{if(active){resize();if(reduced)draw(performance.now())}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 document.querySelector('[data-mode="eye-vision"]')?.addEventListener('click',()=>requestAnimationFrame(start));
})();