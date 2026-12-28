/* AKVERSE ASCII STUDIO — Eye Vision Studio
   Offline, camera-free procedural ASCII eye animation. */
(()=>{'use strict';
 if(window.__akEyeVisionLoaded)return;
 window.__akEyeVisionLoaded=true;
 const $=id=>document.getElementById(id);
 let raf=0,active=false,startAt=0,ctx=null,canvas=null,lastBlink=0,blinkStart=-1;
 const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const chars=' .,:;+=*#%@';
 function stop(){active=false;if(raf)cancelAnimationFrame(raf);raf=0}
 function start(){
  if(active)return;
  canvas=$('eyeCanvas');if(!canvas)return;
  ctx=canvas.getContext('2d');if(!ctx)return;
  active=true;startAt=performance.now();lastBlink=startAt+1800;blinkStart=-1;
  $('eyeStatus').textContent='EYE VISION ACTIVE · LOCAL ANIMATION';
  resize();draw(performance.now());
 }
 function resize(){
  if(!canvas||!ctx)return;
  const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);
  canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function smooth(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
 function draw(now){
  if(!active)return;
  const w=canvas.clientWidth||canvas.width,h=canvas.clientHeight||canvas.height;
  const elapsed=(now-startAt)/1000;
  if(!reduced){
   if(blinkStart<0&&now-lastBlink>4800+Math.sin(elapsed*.43)*900)blinkStart=now;
   if(blinkStart>=0&&now-blinkStart>250){blinkStart=-1;lastBlink=now}
  }
  const blink=blinkStart<0?0:Math.sin(Math.PI*Math.min(1,(now-blinkStart)/250));
  const openness=1-.94*blink;
  const cx=w/2,cy=h/2,rx=Math.min(w*.43,520),ry=Math.min(h*.28,180);
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#030405';ctx.fillRect(0,0,w,h);
  const pupilX=cx+Math.sin(elapsed*.48)*rx*.105,pupilY=cy+Math.sin(elapsed*.71)*ry*.10;
  const spacing=Math.max(5,Math.min(9,w/150));
  for(let y=-ry-30;y<=ry+30;y+=spacing){
   for(let x=-rx-30;x<=rx+30;x+=spacing){
    const nx=x/rx,ny=y/ry;
    const eyeShape=Math.abs(ny)-(0.12+0.88*Math.sqrt(Math.max(0,1-nx*nx)));
    if(Math.abs(nx)>1.08||eyeShape>0.08)continue;
    const lid= Math.abs(ny)/(Math.max(.05,openness));
    if(lid>1.02)continue;
    const dx=x-(pupilX-cx),dy=y-(pupilY-cy),dist=Math.hypot(dx,dy);
    const iris=dist<rx*.22, pupil=dist<rx*.105, ring=dist<rx*.245&&dist>rx*.215;
    const wave=1+Math.sin(x*.025+elapsed*1.7)*.12+Math.cos(y*.04-elapsed)*.08;
    const edge=Math.max(0,1-Math.abs(ny)/(Math.max(.08,openness)*(.18+.82*Math.sqrt(Math.max(0,1-nx*nx)))));
    let lum=(.38+edge*.58)*wave;
    if(iris)lum=.62+Math.sin(dist*.16+elapsed*2)*.18;
    if(ring)lum=.98;
    if(pupil)lum=.025;
    const flicker=.82+.18*Math.sin(x*.09+y*.05+elapsed*2.1);
    const alpha=Math.max(.08,Math.min(1,lum*flicker));
    const size=(pupil?spacing*.78:iris?spacing*.7:spacing*.52)*(1+Math.sin(x*.07+elapsed)*.12);
    ctx.globalAlpha=alpha;ctx.fillStyle=pupil?'#050505':iris?'#d8d5cf':'#e9e6df';
    ctx.beginPath();ctx.ellipse(cx+x,cy+y*openness,size*.48,size*.7,0,0,Math.PI*2);ctx.fill();
   }
  }
  ctx.globalAlpha=1;
  // Dense upper/lower lid arcs made of fine ASCII-like points.
  for(let side of [-1,1]){
   for(let x=-rx;x<=rx;x+=spacing*.72){
    const nx=x/rx,curve=Math.sqrt(Math.max(0,1-nx*nx));
    const y=side*ry*(.13+.87*curve)*openness;
    const shimmer=.7+.3*Math.sin(x*.055+elapsed*2.5);
    ctx.globalAlpha=shimmer;ctx.fillStyle='#f0ede7';
    ctx.beginPath();ctx.arc(cx+x,cy+y,spacing*.25,0,Math.PI*2);ctx.fill();
   }
  }
  ctx.globalAlpha=1;
  if(!reduced)raf=requestAnimationFrame(draw);
 }
 window.AKStartEyeVision=start;window.AKStopEyeVision=stop;window.openAKEyeVision=()=>requestAnimationFrame(start);
 $('eyeBack')?.addEventListener('click',stop);
 $('eyeStop')?.addEventListener('click',()=>{stop();$('eyeStatus').textContent='ANIMATION PAUSED'});
 $('eyePlay')?.addEventListener('click',start);
 window.addEventListener('resize',()=>{if(active){resize();if(reduced)draw(performance.now())}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 document.querySelector('[data-mode="eye-vision"]')?.addEventListener('click',()=>requestAnimationFrame(start));
})();