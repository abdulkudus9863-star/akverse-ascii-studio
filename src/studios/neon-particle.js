/* Studio renderer; dependencies are injected through runtime. */
export function createNeonParticleStudio(runtime) {
  if (!runtime || typeof runtime !== "object") throw new TypeError("A runtime dependency object is required.");
  const { $, ctx, lum, img, mode, animation, frame, touchEvents, touchTrail, activePointer, addTouch, stop, clearTouchState, requestFrame, cancelFrame, chars, motionPoint, magnetPoint, paintTouch, warpPortraitPixels, animationLabel, frameGap, animationStyle, easeOut, livingPointer, brushRadius, paintRasterFrame, rasterHasInteraction, document, performance, requestAnimationFrame, cancelAnimationFrame } = runtime;
  let raf = runtime.raf || 0;
  function particles(cols,rows,data,animate){
const w=$('canvas').width,h=$('canvas').height,cw=w/cols,ch=h/rows,points=[];
for(let i=0;i<cols*rows;i++){const p=i*4,r=data[p],g=data[p+1],b=data[p+2],v=lum(r,g,b);if(v<18)continue;points.push({x:(i%cols)*cw+cw/2,y:Math.floor(i/cols)*ch+ch/2,r,g,b,v,seed:(i*9301+49297)%233280/233280*6.28,index:i})}
const started=performance.now(),duration=2600+(100-+$('speed').value)*15;let last=0,formed=false;
function step(time){
if(time-last<frameGap){raf=requestAnimationFrame(step);return}last=time;const progress=animate?Math.min(1,(time-started)/duration):1;
ctx.clearRect(0,0,w,h);const intensity=+$('color').value/100,shift=$('shift').checked;
for(const p of points){
const pos=motionPoint(p.x,p.y,p.index,w,h,progress);const mp=magnetPoint(pos.x,pos.y);pos.x=mp.x;pos.y=mp.y;if(pos.alpha<=.01)continue;
const wave=(Math.sin(p.seed+time*.0018)+1)/2,rr=shift?70+185*wave:p.r,gg=shift?120+80*(1-wave):p.g,bb=shift?255:p.b;
const pulse=.72+.28*(.5+.5*Math.sin(p.seed+time*.003)),rad=Math.max(.7,Math.min(cw,ch)*(.2+p.v/255*.3)*pulse);
ctx.globalAlpha=pos.alpha;ctx.beginPath();ctx.fillStyle='rgba('+Math.round(rr*intensity)+','+Math.round(gg*intensity)+','+Math.round(bb*intensity)+','+(.35+p.v/255*.65)+')';ctx.shadowBlur=rad*(shift?(frameGap===40?1.7:2.5):(frameGap===40?.8:1.25));ctx.shadowColor='rgb('+Math.round(rr)+','+Math.round(gg)+','+Math.round(bb)+')';ctx.arc(pos.x,pos.y,rad,0,Math.PI*2);ctx.fill();
}
ctx.globalAlpha=1;ctx.shadowBlur=0;paintTouch(time,w,h);warpPortraitPixels(time,w,h);
if(!formed&&progress>=1){formed=true;$('status').textContent='Neon Particle · '+animationLabel()+' complete · '+points.length.toLocaleString()+' particles'}
raf=requestAnimationFrame(step);
}
raf=requestAnimationFrame(step);
}
  particles.stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
  return particles;
}
