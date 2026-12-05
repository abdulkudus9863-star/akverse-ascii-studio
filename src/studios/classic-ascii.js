/* Studio renderer; dependencies are injected through runtime. */
export function createClassicAsciiStudio(runtime) {
  if (!runtime || typeof runtime !== "object") throw new TypeError("A runtime dependency object is required.");
  const { $, ctx, lum, img, mode, animation, frame, touchEvents, touchTrail, activePointer, addTouch, stop, clearTouchState, requestFrame, cancelFrame, chars, motionPoint, magnetPoint, paintTouch, warpPortraitPixels, animationLabel, frameGap, animationStyle, easeOut, livingPointer, brushRadius, paintRasterFrame, rasterHasInteraction, document, performance, requestAnimationFrame, cancelAnimationFrame } = runtime;
  let raf = runtime.raf || 0;
  function ascii(cols,rows,data,animate){
const w=$('canvas').width,h=$('canvas').height,cw=w/cols,ch=h/rows,total=cols*rows;
ctx.textBaseline='top';ctx.font=Math.max(5,ch*1.08)+'px ui-monospace,monospace';
const started=performance.now(),duration=2600+(100-+$('speed').value)*15;let last=0,formed=false;
function paint(time){
ctx.fillStyle='#03060b';ctx.fillRect(0,0,w,h);const t=+$('color').value/100;
const progress=animate?Math.min(1,(time-started)/duration):1;
for(let i=0;i<total;i++){
const p=i*4,r=data[p],g=data[p+1],b=data[p+2],v=lum(r,g,b),glyph=chars[Math.min(chars.length-1,Math.floor((255-v)/256*chars.length))];if(glyph===' ')continue;
const x=i%cols*cw,y=Math.floor(i/cols)*ch,pos=motionPoint(x,y,i,w,h,progress);
if(pos.alpha<=.01)continue;
const pulse=.91+.09*Math.sin(time*.0018+i*.012),bright=pulse*(.82+v/255*.18);
ctx.globalAlpha=pos.alpha;ctx.fillStyle='rgb('+Math.round(Math.max(0,10+(r-10)*t)*bright)+','+Math.round(Math.max(0,10+(g-10)*t)*bright)+','+Math.round(Math.max(0,15+(b-15)*t)*bright)+')';ctx.fillText(glyph,pos.x,pos.y);
}
ctx.globalAlpha=1;ctx.fillStyle='rgba(69,221,255,.035)';ctx.fillRect(0,(time*.045)%h,w,Math.max(2,ch*.55));paintTouch(time,w,h);warpPortraitPixels(time,w,h);
}
function step(time){if(time-last<frameGap){raf=requestAnimationFrame(step);return}last=time;paint(time);if(!formed&&(time-started>=duration)){formed=true;$('status').textContent='Classic ASCII · '+animationLabel()+' complete · '+cols+' × '+rows+' characters'}raf=requestAnimationFrame(step)}
if(animate)raf=requestAnimationFrame(step);else{paint(started+duration);raf=requestAnimationFrame(step)}
}
  ascii.stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
  return ascii;
}
