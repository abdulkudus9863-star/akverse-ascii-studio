/* AKVERSE ASCII STUDIO — Eye Vision: refined dotted portrait and natural blink. */
(()=>{'use strict';
 if(window.__akEyeVisionLoaded)return;window.__akEyeVisionLoaded=true;
 const $=id=>document.getElementById(id);
 let raf=0,active=false,startAt=0,nextBlinkAt=0,blinkStart=-1,canvas=null,ctx=null,source=null,pixels=null,resizeObserver=null,effect='scan',effectStarted=0;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
 const portrait=new Image();
 portrait.onload=()=>{source=document.createElement('canvas');source.width=portrait.naturalWidth;source.height=portrait.naturalHeight;const c=source.getContext('2d',{willReadFrequently:true});c.drawImage(portrait,0,0);pixels=c.getImageData(0,0,source.width,source.height);if(active)draw(performance.now());};
 portrait.onerror=()=>{const status=$('eyeStatus');if(status)status.textContent='PORTRAIT ASSET FAILED TO LOAD';};
 portrait.src=window.AK_EYE_PORTRAIT_DATA||'';
 function resize(){if(!canvas||!ctx)return;const r=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.5);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));ctx.setTransform(d,0,0,d,0,0);}
 function stop(){active=false;if(raf)cancelAnimationFrame(raf);raf=0;}
 function scheduleBlink(now){nextBlinkAt=now+3400+Math.random()*2300;}
 function blink(now){if(reduced)return 0;if(blinkStart<0&&now>=nextBlinkAt)blinkStart=now;if(blinkStart<0)return 0;const t=(now-blinkStart)/360;if(t>=1){blinkStart=-1;scheduleBlink(now);return 0;}return Math.sin(Math.PI*t);}
 function hash(x,y){const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);}
 function selectEffect(name){effect=name;effectStarted=performance.now();const status=$('eyeStatus');if(status)status.textContent='EYE VISION · '+({fly:'FLY IN',spiral:'SPIRAL',scan:'SCAN REVEAL',explode:'EXPLOSION ASSEMBLE',wave:'WAVE SWEEP'}[name]||name.toUpperCase());if(!active)start();else if(!reduced&&!raf)raf=requestAnimationFrame(draw);}
 function effectPoint(sx,sy,now,ox,oy,scale){
  const elapsed=Math.max(0,now-effectStarted),p=Math.min(1,elapsed/1750),ease=1-Math.pow(1-p,3),tx=ox+(sx+.5)*scale,ty=oy+(sy+.5)*scale;
  if(effect==='scan'){const front=-12+(source.width+24)*ease;return sx<=front?{x:tx,y:ty,a:1}:{skip:true};}
  if(effect==='wave'){const front=-12+(source.width+24)*ease+Math.sin(sy*.11)*9;return sx<=front?{x:tx,y:ty+Math.sin(sx*.08+sy*.035+elapsed*.004)*(1-ease)*9*scale,a:1}:{skip:true};}
  if(p>=1)return{x:tx,y:ty,a:1};
  const cx=source.width/2,cy=source.height/2,dx=sx-cx,dy=sy-cy,angle=Math.atan2(dy,dx),dist=Math.hypot(dx,dy),r=hash(sx,sy);
  if(effect==='fly'){const edge=Math.floor(r*4),start=edge===0?[-30-r*80,sy]:edge===1?[source.width+30+r*80,sy]:edge===2?[sx,-30-r*80]:[sx,source.height+30+r*80];return{x:ox+(start[0]+(sx-start[0])*ease)*scale,y:oy+(start[1]+(sy-start[1])*ease)*scale,a:ease};}
  if(effect==='spiral'){const a=angle+(1-ease)*Math.PI*5,rad=dist+(1-ease)*(source.width*.55+ r*35);return{x:ox+(cx+Math.cos(a)*rad)*scale,y:oy+(cy+Math.sin(a)*rad)*scale,a:ease};}
  if(effect==='explode'){const spread=(1-ease)*(source.width*.42+r*32);return{x:tx+Math.cos(angle)*spread*scale,y:ty+Math.sin(angle)*spread*scale,a:ease};}
  return{x:tx,y:ty,a:1};
 }
 function sampleTone(x,y,fallback){const sx=Math.max(0,Math.min(source.width-1,Math.round(x))),sy=Math.max(0,Math.min(source.height-1,Math.round(y))),k=(sy*source.width+sx)*4,d=pixels.data;return 'rgb('+d[k]+','+d[k+1]+','+d[k+2]+')';}
 function eyelid(x,y,rx,ry,amount){
  if(amount<.025)return;
  const close=ry*amount,skin=sampleTone(x,y-ry*1.7,'#bda9a0');
  ctx.save();ctx.fillStyle=skin;
  ctx.beginPath();ctx.moveTo(x-rx,y-ry*.12);ctx.quadraticCurveTo(x,y-ry*.9+close,x+rx,y-ry*.08);
  ctx.lineTo(x+rx*.92,y+close*.42);ctx.quadraticCurveTo(x,y+close*.82,x-rx*.92,y+close*.42);ctx.closePath();ctx.fill();
  // Fine halftone stipple keeps the eyelid consistent with the portrait.
  const spacing=Math.max(1.25,rx/8);
  for(let px=-rx;px<=rx;px+=spacing)for(let py=-ry*.1;py<=close*.7;py+=spacing){
   const nx=px/rx,ny=(py+ry*.1)/Math.max(1,close+ry*.1);
   if(nx*nx+ny*ny<1){ctx.fillStyle=((Math.round(px/spacing)+Math.round(py/spacing))%3===0)?'rgba(245,231,220,.48)':'rgba(55,43,39,.22)';ctx.beginPath();ctx.arc(x+px,y+py,Math.max(.35,spacing*.13),0,Math.PI*2);ctx.fill();}
  }
  // Eyelashes become visible only as the lids meet.
  if(amount>.68){ctx.strokeStyle='rgba(32,24,23,'+Math.min(.9,(amount-.68)*2.8)+')';ctx.lineWidth=Math.max(.65,rx*.035);ctx.beginPath();ctx.moveTo(x-rx*.96,y+close*.55);ctx.quadraticCurveTo(x,y+close*.9,x+rx*.96,y+close*.55);ctx.stroke();}
  ctx.restore();
 }
 function draw(now){
  if(!active||!canvas||!ctx)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);ctx.fillStyle='#020303';ctx.fillRect(0,0,w,h);
  if(!pixels){ctx.fillStyle='#aaa';ctx.font='10px ui-monospace,monospace';ctx.fillText('LOADING PORTRAIT…',14,22);if(!reduced)raf=requestAnimationFrame(draw);return;}
  const sw=source.width,sh=source.height,scale=Math.min(w/sw,h/sh),dw=sw*scale,dh=sh*scale,ox=(w-dw)/2,oy=(h-dh)/2;
  const b=blink(now),dotStep=2;
  // Render the source as a stable, high-contrast halftone grid.
  for(let sy=0;sy<sh;sy+=dotStep)for(let sx=0;sx<sw;sx+=dotStep){
   const k=(sy*sw+sx)*4,d=pixels.data,L=.2126*d[k]+.7152*d[k+1]+.0722*d[k+2];if(L<25)continue;
   const alpha=Math.min(.98,Math.max(.18,(L-12)/220)),radius=(.34+L/255*.64)*Math.max(.8,scale*.88);
   ctx.globalAlpha=alpha;ctx.fillStyle=L>205?'#f4f1e9':L>125?'#c9c6be':L>70?'#96938d':'#625f5b';
   ctx.beginPath();ctx.arc(ox+(sx+.5)*scale,oy+(sy+.5)*scale,radius,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  // Eye centers are calibrated to the bundled 144 × 95 portrait crop.
  if(b>.01){eyelid(ox+43*scale,oy+27*scale,13*scale,7*scale,b);eyelid(ox+99*scale,oy+29*scale,15*scale,7*scale,b);}
  if(!reduced)raf=requestAnimationFrame(draw);
 }
 function start(){if(active)return;canvas=$('eyeCanvas');if(!canvas)return;ctx=canvas.getContext('2d');if(!ctx)return;active=true;startAt=performance.now();scheduleBlink(startAt);blinkStart=-1;resize();const status=$('eyeStatus');if(status)status.textContent='EYE VISION ACTIVE · NATURAL DOT BLINK';if(window.ResizeObserver&&!resizeObserver){resizeObserver=new ResizeObserver(()=>{if(active){resize();if(reduced)draw(performance.now());}});resizeObserver.observe(canvas);}draw(performance.now());}
 function pause(){stop();const status=$('eyeStatus');if(status)status.textContent='ANIMATION PAUSED';}
 window.AKStartEyeVision=start;window.AKStopEyeVision=stop;window.AKSelectEyeEffect=selectEffect;window.openAKEyeVision=()=>requestAnimationFrame(start);
 $('eyeBack')?.addEventListener('click',stop);$('eyeStop')?.addEventListener('click',pause);$('eyePlay')?.addEventListener('click',()=>selectEffect(effect));document.querySelectorAll('[data-eye-effect]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-eye-effect]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});selectEffect(button.dataset.eyeEffect);}));
 window.addEventListener('resize',()=>{if(active){resize();if(reduced)draw(performance.now());}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 document.querySelector('[data-mode="eye-vision"]')?.addEventListener('click',()=>requestAnimationFrame(start));
})();