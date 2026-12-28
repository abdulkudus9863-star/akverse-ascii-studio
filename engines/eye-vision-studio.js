/* AKVERSE ASCII STUDIO — Eye Vision: portrait halftone + automatic blink. */
(()=>{'use strict';
 if(window.__akEyeVisionLoaded)return; window.__akEyeVisionLoaded=true;
 const $=id=>document.getElementById(id);
 let raf=0,active=false,startAt=0,lastBlink=0,blinkStart=-1,canvas=null,ctx=null,source=null,pixels=null;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
 const portrait=new Image();
 portrait.onload=()=>{source=document.createElement('canvas');source.width=portrait.naturalWidth;source.height=portrait.naturalHeight;const c=source.getContext('2d',{willReadFrequently:true});c.drawImage(portrait,0,0);pixels=c.getImageData(0,0,source.width,source.height);if(active)draw(performance.now());};
 portrait.onerror=()=>{$('eyeStatus').textContent='PORTRAIT ASSET FAILED TO LOAD';};
 portrait.src=window.AK_EYE_PORTRAIT_DATA||'';
 function resize(){if(!canvas)return;const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));ctx.setTransform(d,0,0,d,0,0);}
 function stop(){active=false;if(raf)cancelAnimationFrame(raf);raf=0;}
 function blink(now){if(reduced)return 0;if(blinkStart<0&&now-lastBlink>3900+Math.sin((now-startAt)/2200)*650)blinkStart=now;if(blinkStart<0)return 0;const t=(now-blinkStart)/330;if(t>=1){blinkStart=-1;lastBlink=now;return 0;}return Math.sin(Math.PI*t);}
 function draw(now){
  if(!active||!canvas||!ctx)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);ctx.fillStyle='#020303';ctx.fillRect(0,0,w,h);
  if(!pixels){ctx.fillStyle='#aaa';ctx.font='10px monospace';ctx.fillText('LOADING PORTRAIT…',14,22);if(!reduced)raf=requestAnimationFrame(draw);return;}
  const sw=source.width,sh=source.height,scale=Math.min(w/sw,h/sh),dw=sw*scale,dh=sh*scale,ox=(w-dw)/2,oy=(h-dh)/2;
  const step=Math.max(1.8,2.15*scale),b=blink(now);
  for(let sy=0;sy<sh;sy+=2)for(let sx=0;sx<sw;sx+=2){
   const k=(sy*sw+sx)*4,L=pixels.data[k];if(L<34)continue;
   const alpha=Math.min(.98,(L-22)/210),radius=(.38+L/255*.72)*Math.max(.75,scale*.95);
   ctx.globalAlpha=alpha;ctx.fillStyle=L>205?'#f2f0e9':L>120?'#c7c6c0':'#858680';
   ctx.beginPath();ctx.arc(ox+(sx+.5)*scale,oy+(sy+.5)*scale,radius,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  // Animated upper/lower eyelids close over both eyes, then reopen.
  if(b>.015){
   const eyes=[[43,27,13,7],[99,29,15,7]];
   for(const [ex,ey,rx,ry] of eyes){
    const x=ox+ex*scale,y=oy+ey*scale;
    ctx.fillStyle='#050606';ctx.beginPath();ctx.ellipse(x,y,rx*scale,Math.max(1,ry*scale*b),0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='rgba(224,222,214,'+Math.min(1,b*1.15)+')';ctx.lineWidth=Math.max(.7,scale*.7);
    ctx.beginPath();ctx.moveTo(x-rx*scale,y);ctx.quadraticCurveTo(x,y-ry*scale*.35,x+rx*scale,y);ctx.stroke();
   }
  }
  if(!reduced)raf=requestAnimationFrame(draw);
 }
 function start(){if(active)return;canvas=$('eyeCanvas');if(!canvas)return;ctx=canvas.getContext('2d');if(!ctx)return;active=true;startAt=performance.now();lastBlink=startAt;blinkStart=-1;resize();$('eyeStatus').textContent='EYE VISION ACTIVE · LIVE DOT PORTRAIT';draw(performance.now());}
 function pause(){stop();if($('eyeStatus'))$('eyeStatus').textContent='ANIMATION PAUSED';}
 window.AKStartEyeVision=start;window.AKStopEyeVision=stop;window.openAKEyeVision=()=>requestAnimationFrame(start);
 $('eyeBack')?.addEventListener('click',stop);$('eyeStop')?.addEventListener('click',pause);$('eyePlay')?.addEventListener('click',start);
 window.addEventListener('resize',()=>{if(active){resize();if(reduced)draw(performance.now());}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 document.querySelector('[data-mode="eye-vision"]')?.addEventListener('click',()=>requestAnimationFrame(start));
})();