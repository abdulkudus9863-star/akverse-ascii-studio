/* AKVERSE ASCII STUDIO · LIVE CAMERA ENGINE */
/* Camera rendering, pixel disintegration, hand tracking and nine gesture effects. */
(()=>{
 const $=id=>document.getElementById(id),section=$('liveCameraStudio'),video=$('cameraVideo'),canvas=$('cameraCanvas'),ctx=canvas.getContext('2d',{alpha:false}),source=document.createElement('canvas'),sctx=source.getContext('2d',{willReadFrequently:true});
 let stream=null,raf=0,lastFrame=0,facing='user',running=false;
 const chars='@#W$9876543210?!abc;:+=-,._ ';
 function stopCamera(message='CAMERA STOPPED'){
  running=false;if(raf)cancelAnimationFrame(raf);raf=0;
  if(stream){stream.getTracks().forEach(track=>track.stop());stream=null}
  video.pause();video.srcObject=null;$('cameraStart').disabled=false;$('cameraStop').disabled=true;
  $('cameraState').textContent=message;$('cameraResolution').textContent='WAITING FOR CAMERA';
 }
 function openStudio(){
  document.body.classList.remove('code-workspace');$('codeExplorer').style.display='none';$('aboutPage').hidden=true;
  $('home').style.setProperty('display','none','important');$('studio').classList.remove('active');section.classList.add('active');
  window.scrollTo({top:0,behavior:'smooth'});
 }
 async function startCamera(){
  stopCamera('REQUESTING CAMERA PERMISSION…');
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$('cameraState').textContent='CAMERA API UNAVAILABLE';$('cameraResolution').textContent='USE HTTPS IN A SUPPORTED BROWSER';return}
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:720}}});
   video.srcObject=stream;await video.play();running=true;
   $('cameraStart').disabled=true;$('cameraStop').disabled=false;
   $('cameraPlaceholder').style.display='none';
   $('cameraState').textContent='LIVE · PROCESSING ON DEVICE';
   $('cameraResolution').textContent=video.videoWidth+' × '+video.videoHeight;
   raf=requestAnimationFrame(drawFrame);
  }catch(error){
   stopCamera(error&&error.name==='NotAllowedError'?'CAMERA PERMISSION DENIED':'CAMERA ERROR · '+(error&&error.name||'UNKNOWN'));
   $('cameraResolution').textContent='CHECK PERMISSION AND TRY AGAIN';
  }
 }
 function drawFrame(time){
  if(!running||video.readyState<2){raf=requestAnimationFrame(drawFrame);return}
  if(time-lastFrame<66){raf=requestAnimationFrame(drawFrame);return}
  lastFrame=time;
  const cols=+$('cameraDensity').value,cellW=960/cols,cellH=cellW*1.72,rows=Math.max(1,Math.floor((video.videoHeight/video.videoWidth)*cols/1.72));
  source.width=cols;source.height=rows;
  sctx.save();sctx.clearRect(0,0,cols,rows);
  if($('cameraMirror').checked){sctx.translate(cols,0);sctx.scale(-1,1)}
  sctx.drawImage(video,0,0,cols,rows);sctx.restore();
  const pixels=sctx.getImageData(0,0,cols,rows).data,style=$('cameraStyle').value;
  canvas.width=960;canvas.height=Math.ceil(rows*cellH);
  ctx.fillStyle='#020402';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.textBaseline='top';ctx.font=Math.max(5,cellH*.88)+'px ui-monospace,monospace';
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const i=(y*cols+x)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2],l=.2126*r+.7152*g+.0722*b;
   if(style==='blocks'){
    const size=cellW*.92;ctx.fillStyle='rgb('+r+','+g+','+b+')';ctx.fillRect(x*cellW,y*cellH,size,cellH*.9);continue;
   }
   const index=Math.min(chars.length-1,Math.floor((255-l)/256*chars.length)),glyph=chars[index];
   if(glyph===' ')continue;
   if(style==='matrix'){const v=Math.round(65+l*.65);ctx.fillStyle='rgb(35,'+Math.min(255,v+35)+',55)'}
   else if(style==='ascii'){ctx.fillStyle='rgb('+r+','+g+','+b+')'}
   else{const v=Math.round(l);ctx.fillStyle='rgb('+v+','+v+','+v+')'}
   ctx.fillText(glyph,x*cellW,y*cellH);
  }
  if(window.__akverseDrawHandEffects)window.__akverseDrawHandEffects(ctx,canvas.width,canvas.height);
  raf=requestAnimationFrame(drawFrame);
 }
 $('cameraStart').addEventListener('click',startCamera);
 $('cameraStop').addEventListener('click',()=>{stopCamera();$('cameraPlaceholder').style.display='flex'});
 $('cameraFlip').addEventListener('click',async()=>{facing=facing==='user'?'environment':'user';if(running)await startCamera();$('cameraState').textContent=running?'LIVE · '+(facing==='user'?'FRONT':'REAR')+' CAMERA':'CAMERA FACING · '+(facing==='user'?'FRONT':'REAR')});
 $('cameraBack').addEventListener('click',()=>{stopCamera();section.classList.remove('active');$('cameraPlaceholder').style.display='flex';$('home').style.setProperty('display','block','important');window.scrollTo({top:0,behavior:'smooth'})});
 $('cameraDensity').addEventListener('input',()=>{$('cameraDensityValue').textContent=$('cameraDensity').value});
 window.addEventListener('pagehide',()=>stopCamera('CAMERA CLOSED'));
 window.openAKLiveCamera=openStudio;
})();

(()=>{
 const button=document.getElementById('cameraPixelButton');
 const portraitButton=document.getElementById('cameraPixelPortrait');
 const canvas=document.getElementById('cameraCanvas');
 const stage=canvas?.parentElement;
 if(!button||!portraitButton||!canvas||!stage)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let buttonBusy=false,portraitBusy=false;
 const ease=t=>1-Math.pow(1-t,3);
 function dissolveButton(){
  if(buttonBusy)return;buttonBusy=true;
  const rect=button.getBoundingClientRect(),w=Math.max(1,Math.round(rect.width)),h=Math.max(1,Math.round(rect.height));
  const snap=document.createElement('canvas');snap.width=w*2;snap.height=h*2;
  const sc=snap.getContext('2d');sc.scale(2,2);
  const st=getComputedStyle(button);
  sc.fillStyle=st.backgroundColor;sc.fillRect(0,0,w,h);
  sc.strokeStyle=st.borderColor;sc.strokeRect(.5,.5,w-1,h-1);
  sc.fillStyle=st.color;sc.font=st.font;sc.textAlign='center';sc.textBaseline='middle';sc.fillText(button.textContent.trim(),w/2,h/2,w-8);
  const data=sc.getImageData(0,0,snap.width,snap.height).data,step=4,parts=[];
  for(let y=0;y<snap.height;y+=step)for(let x=0;x<snap.width;x+=step){
   const i=(y*snap.width+x)*4;if(data[i+3]<70)continue;
   parts.push({x:x/2,y:y/2,c:'rgb('+data[i]+','+data[i+1]+','+data[i+2]+')',vx:(Math.random()-.5)*6,vy:(Math.random()-.5)*6-1});
  }
  const overlay=document.createElement('canvas');overlay.className='pixel-effect-button-canvas';overlay.width=w*2;overlay.height=h*2;button.appendChild(overlay);
  button.style.color='transparent';button.style.borderColor='transparent';
  const c=overlay.getContext('2d'),start=performance.now(),duration=reduced?1:1050;
  function frame(now){const p=Math.min(1,(now-start)/duration),spread=ease(Math.min(1,p/.72)),back=p>.72?(p-.72)/.28:0;c.clearRect(0,0,overlay.width,overlay.height);
   for(const q of parts){const x=q.x+q.vx*spread*25*(1-back),y=q.y+(q.vy*spread*25+spread*spread*22)*(1-back);c.fillStyle=q.c;c.fillRect(x*2,y*2,step,step)}
   if(p<1)requestAnimationFrame(frame);else{overlay.remove();button.style.color='';button.style.borderColor='';buttonBusy=false}}
  requestAnimationFrame(frame);
 }
 function dissolveLiveImage(){
  if(portraitBusy||!canvas.width||!canvas.height||!document.getElementById('cameraStop')||document.getElementById('cameraStop').disabled)return;
  portraitBusy=true;portraitButton.disabled=true;
  const w=canvas.width,h=canvas.height,copy=document.createElement('canvas');copy.width=w;copy.height=h;
  copy.getContext('2d').drawImage(canvas,0,0);
  const data=copy.getContext('2d').getImageData(0,0,w,h).data;
  const overlay=document.createElement('canvas');overlay.className='camera-pixel-overlay';overlay.width=w;overlay.height=h;
  stage.appendChild(overlay);canvas.classList.add('camera-pixel-dissolving');
  const c=overlay.getContext('2d'),step=Math.max(3,Math.ceil(Math.sqrt(w*h/5500))),parts=[];
  for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){const i=(y*w+x)*4,a=data[i+3];if(a<10)continue;parts.push({x,y,c:'rgba('+data[i]+','+data[i+1]+','+data[i+2]+','+(a/255)+')',vx:(Math.random()-.5)*2.5,vy:(Math.random()-.5)*2.5-.35})}
  const start=performance.now(),duration=reduced?1:1450;
  function frame(now){const p=Math.min(1,(now-start)/duration),spread=ease(Math.min(1,p/.64)),back=p>.64?ease((p-.64)/.36):0;c.clearRect(0,0,w,h);
   for(const q of parts){const factor=spread*(1-back),x=q.x+q.vx*Math.min(w,h)*.45*factor,y=q.y+(q.vy*Math.min(w,h)*.45*spread+spread*spread*step*4)*(1-back);c.fillStyle=q.c;c.fillRect(x,y,step,step)}
   if(p<1)requestAnimationFrame(frame);else{overlay.remove();canvas.classList.remove('camera-pixel-dissolving');portraitBusy=false;portraitButton.disabled=false}}
  requestAnimationFrame(frame);
 }
 button.addEventListener('click',dissolveButton);
 portraitButton.addEventListener('click',dissolveLiveImage);
 const start=document.getElementById('cameraStart'),stop=document.getElementById('cameraStop');
 function sync(){portraitButton.disabled=!!stop.disabled||portraitBusy}
 new MutationObserver(sync).observe(stop,{attributes:true,attributeFilter:['disabled']});
 start.addEventListener('click',()=>setTimeout(sync,300));
 stop.addEventListener('click',sync);
 sync();
})();

(()=> {
 const $=id=>document.getElementById(id),video=$('cameraVideo'),canvas=$('cameraCanvas');
 const start=$('cameraStart'),stop=$('cameraStop'),toggle=$('cameraHandAuto'),auto=$('cameraAutoEffects'),status=$('cameraHandStatus');
 const modeButtons=[...document.querySelectorAll('[data-camera-effect]')];
 if(!video||!canvas||!start||!stop||!toggle||!status||!modeButtons.length)return;
 const CDN='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/',CDN_FALLBACK='https://unpkg.com/@mediapipe/hands@0.4.1675469240/';
 const SEG_CDN='https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/',SEG_CDN_FALLBACK='https://unpkg.com/@mediapipe/selfie_segmentation@0.1.1675465747/';
 let hands=null,segmentation=null,handLoader=null,segLoader=null,handsBase=CDN,segmentationBase=SEG_CDN,active=false,busy=false,modelReady=false,frameLoopBusy=false,frameLoopGeneration=0,trackingGeneration=0,lastSend=0,lastSegSend=0,lastResultAt=0,firstSendAt=0,sendErrors=0,raf=0;
 let detected=[],previous=new Map(),lastOpen=new Set(),lastFist=new Set(),lastPinch=new Set(),lastDistance=null,lastBurst=0,attractor=null;
 let particles=[],effectMode='explosion',personPresent=true,vanishState='visible',vanishStarted=0,vanishParticles=[],lastMaskCheck=0;
 const sample=document.createElement('canvas'),sampleCtx=sample.getContext('2d',{willReadFrequently:true});
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>1-Math.pow(1-t,3);
 const setStatus=(state,message)=>{status.dataset.state=state;status.querySelector('span').textContent=message};
 function loadScript(bases,file,ready){
  return new Promise(async(resolve,reject)=>{
   if(ready()){resolve(bases[0]);return}
   let lastError=null;
   for(const base of bases){
    const script=document.createElement('script');script.src=base+file;script.crossOrigin='anonymous';
    try{
     await new Promise((loaded,failed)=>{
      let settled=false;
      const finish=(fn,value)=>{if(settled)return;settled=true;clearTimeout(timer);script.onload=null;script.onerror=null;fn(value)};
      const timer=setTimeout(()=>finish(failed,new Error('Vision library load timed out')),15000);
      script.onload=()=>ready()?finish(loaded):finish(failed,new Error('Vision library loaded but did not initialize'));
      script.onerror=()=>finish(failed,new Error('Vision library CDN request failed'));
      document.head.appendChild(script);
     });
     if(ready()){resolve(base);return}
     throw new Error('Vision library did not initialize');
    }catch(error){lastError=error;script.remove()}
   }
   reject(lastError||new Error('All vision library sources failed'));
  });
 }
 function loadHands(){
  if(handLoader)return handLoader;
  handLoader=loadScript([CDN,CDN_FALLBACK],'hands.js',()=>!!window.Hands).then(base=>{handsBase=base;return base}).catch(error=>{handLoader=null;throw error});
  return handLoader;
 }
 function loadSegmentation(){
  if(segLoader)return segLoader;
  segLoader=loadScript([SEG_CDN,SEG_CDN_FALLBACK],'selfie_segmentation.js',()=>!!window.SelfieSegmentation).then(base=>{segmentationBase=base;return base}).catch(error=>{segLoader=null;throw error});
  return segLoader;
 }
 function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
 function handData(landmarks,index){
  const tips=[8,12,16,20],pips=[6,10,14,18],wrist=landmarks[0],extended=tips.map((tip,i)=>distance(landmarks[tip],wrist)>distance(landmarks[pips[i]],wrist)*1.12),count=extended.filter(Boolean).length;
  const pinch=distance(landmarks[4],landmarks[8])<.065,open=count>=3&&!pinch,fist=count<=1&&!pinch;
  return{id:index,landmarks,center:{x:(landmarks[0].x+landmarks[9].x)/2,y:(landmarks[0].y+landmarks[9].y)/2},open,fist,pinch,count};
 }
 function screenPoint(hand){return{x:$('cameraMirror').checked?1-hand.center.x:hand.center.x,y:hand.center.y}}
 function captureFragments(cx,cy,count,power,spread=1){
  if(!canvas.width||!canvas.height)return;
  const w=canvas.width,h=canvas.height,step=Math.max(4,Math.ceil(Math.sqrt(w*h/Math.max(250,count*1.7))));
  sample.width=Math.max(1,Math.ceil(w/step));sample.height=Math.max(1,Math.ceil(h/step));
  sampleCtx.clearRect(0,0,sample.width,sample.height);sampleCtx.drawImage(canvas,0,0,sample.width,sample.height);
  let data;try{data=sampleCtx.getImageData(0,0,sample.width,sample.height).data}catch(e){return}
  const max=Math.min(1200,count),centerX=cx==null?w/2:cx,centerY=cy==null?h/2:cy;
  const candidates=[];
  for(let y=0;y<sample.height;y++)for(let x=0;x<sample.width;x++){
   const i=(y*sample.width+x)*4;if(data[i+3]<30)continue;
   candidates.push({x:x*step,y:y*step,c:'rgb('+data[i]+','+data[i+1]+','+data[i+2]+')'});
  }
  const stride=Math.max(1,Math.floor(candidates.length/Math.max(1,max)));
  for(let i=0;i<candidates.length&&particles.length<2200;i+=stride){
   const q=candidates[i],dx=q.x-centerX,dy=q.y-centerY,len=Math.max(1,Math.hypot(dx,dy)),angle=Math.atan2(dy,dx)+(Math.random()-.5)*.55,speed=(1.8+Math.random()*5.5)*power;
   particles.push({x:q.x,y:q.y,ox:q.x,oy:q.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,c:q.c,size:Math.max(2,step*.8),life:48+Math.random()*38,mode:'burst'});
  }
 }
 function spawnTrail(x,y,dx,dy,amount=34){
  if(!canvas.width)return;
  const w=canvas.width,h=canvas.height,step=9,sx=Math.max(0,Math.min(w-1,Math.round(x*w))),sy=Math.max(0,Math.min(h-1,Math.round(y*h)));
  sample.width=Math.max(1,Math.ceil(w/step));sample.height=Math.max(1,Math.ceil(h/step));sampleCtx.drawImage(canvas,0,0,sample.width,sample.height);
  const data=sampleCtx.getImageData(0,0,sample.width,sample.height).data,cx=Math.floor(sx/step),cy=Math.floor(sy/step);
  for(let i=0;i<amount&&particles.length<2200;i++){
   const px=clamp(cx+Math.round((Math.random()-.5)*12),0,sample.width-1),py=clamp(cy+Math.round((Math.random()-.5)*12),0,sample.height-1),at=(py*sample.width+px)*4;
   particles.push({x:px*step,y:py*step,ox:px*step,oy:py*step,vx:dx*canvas.width*.09+(Math.random()-.5)*2,vy:dy*canvas.height*.09+(Math.random()-.5)*2,c:'rgb('+data[at]+','+data[at+1]+','+data[at+2]+')',size:step,life:36+Math.random()*20,mode:'trail'});
  }
 }
 function onResults(results){
  if(!active)return;
  lastResultAt=performance.now();sendErrors=0;
  detected=(results.multiHandLandmarks||[]).slice(0,2).map(handData);
  const now=performance.now(),openNow=new Set(),fistNow=new Set(),pinchNow=new Set();
  for(const hand of detected){
   const pt=screenPoint(hand),x=pt.x,y=pt.y,prev=previous.get(hand.id);
   if(hand.open)openNow.add(hand.id);if(hand.fist)fistNow.add(hand.id);if(hand.pinch)pinchNow.add(hand.id);
   if(prev){
    const dx=x-prev.x,dy=y-prev.y,velocity=Math.hypot(dx,dy);
    if((effectMode==='trail'||effectMode==='touch'||effectMode==='spark')&&auto.checked&&velocity>.003){
     const tip=hand.landmarks[8],tx=$('cameraMirror').checked?1-tip.x:tip.x,ty=tip.y;
     if(effectMode==='trail')spawnTrail(x,y,dx,dy,34);
     if(effectMode==='touch')spawnTrail(tx,ty,prev.tip?tx-prev.tip.x:dx,prev.tip?ty-prev.tip.y:dy,42);
     if(effectMode==='spark'&&velocity>.008)spawnTrail(tx,ty,dx*1.8,dy*1.8,16);
    }
    if(effectMode==='explosion'&&auto.checked&&hand.open&&velocity>.025&&now-lastBurst>900){captureFragments(x*canvas.width,y*canvas.height,760,1.45);lastBurst=now}
   }
   const indexTip=hand.landmarks[8],tipPoint={x:$('cameraMirror').checked?1-indexTip.x:indexTip.x,y:indexTip.y};
   previous.set(hand.id,{x,y,tip:tipPoint});
   if(effectMode==='explosion'&&auto.checked&&hand.open&&!lastOpen.has(hand.id)&&now-lastBurst>650){captureFragments(x*canvas.width,y*canvas.height,760,1.5);lastBurst=now}
   if(effectMode==='gravity'&&hand.fist){attractor={x:x*canvas.width,y:y*canvas.height};if(auto.checked&&!lastFist.has(hand.id)){captureFragments(attractor.x,attractor.y,850,.55);for(const p of particles){p.vx+=(attractor.x-p.x)*.025;p.vy+=(attractor.y-p.y)*.025}}}
   if(effectMode==='trail'&&auto.checked&&hand.pinch)spawnTrail(x,y,0,0);
   if(effectMode==='magnet'&&auto.checked&&hand.pinch){
    const pinchPoint={x:(hand.landmarks[4].x+hand.landmarks[8].x)*.5,y:(hand.landmarks[4].y+hand.landmarks[8].y)*.5};
    attractor={x:($('cameraMirror').checked?1-pinchPoint.x:pinchPoint.x)*canvas.width,y:pinchPoint.y*canvas.height};
    if(!lastPinch.has(hand.id))captureFragments(attractor.x,attractor.y,650,.65);
   }
   if(effectMode==='ripple'&&auto.checked&&hand.open&&!lastOpen.has(hand.id)&&now-lastBurst>450){
    captureFragments(x*canvas.width,y*canvas.height,920,1.25);lastBurst=now;
   }
  }
  for(const key of [...previous.keys()])if(!detected.some(hand=>hand.id===key))previous.delete(key);
  if(effectMode==='dual'&&detected.length===2){
   const a=screenPoint(detected[0]),b=screenPoint(detected[1]),sep=distance(a,b);
   if(lastDistance!==null&&auto.checked&&Math.abs(sep-lastDistance)>.012&&now-lastBurst>120){
    const center={x:(a.x+b.x)*.5*canvas.width,y:(a.y+b.y)*.5*canvas.height},delta=sep-lastDistance;
    if(delta>0)captureFragments(center.x,center.y,Math.min(500,Math.round(delta*18000)),Math.min(2,1+delta*8));
    else attractor=center;
    lastBurst=now;
   }
   lastDistance=sep;
  }else lastDistance=null;
  if(!['gravity','dual','magnet'].includes(effectMode))attractor=null;
  lastOpen=openNow;lastFist=fistNow;lastPinch=pinchNow;
  const count=detected.length;
  setStatus('ready',count?'HAND DETECTED · '+count+' HAND'+(count===1?'':'S')+' · '+effectMode.toUpperCase():'MODEL ACTIVE · NO HAND DETECTED · SHOW YOUR PALM');
 }
 function onSegmentation(results){
  if(!active||effectMode!=='vanish')return;
  const mask=results.segmentationMask;if(!mask)return;
  const w=48,h=48;sample.width=w;sample.height=h;sampleCtx.clearRect(0,0,w,h);sampleCtx.drawImage(mask,0,0,w,h);
  const d=sampleCtx.getImageData(0,0,w,h).data;let present=0;
  for(let i=0;i<d.length;i+=4){const v=(d[i]+d[i+1]+d[i+2])/3;if(v>75)present++}
  const ratio=present/(w*h),now=performance.now(),next=ratio>.075;
  if(now-lastMaskCheck<500)return;lastMaskCheck=now;
  if(personPresent&&!next&&vanishState==='visible'){
   beginVanish(false);personPresent=false;
  }else if(!personPresent&&next&&vanishState==='gone'){
   beginVanish(true);personPresent=true;
  }
 }
 function beginVanish(reform){
  if(!canvas.width||!canvas.height)return;
  if(!reform||!vanishParticles.length){
   const w=canvas.width,h=canvas.height,step=Math.max(4,Math.ceil(Math.sqrt(w*h/2600))),snap=document.createElement('canvas');snap.width=w;snap.height=h;snap.getContext('2d').drawImage(canvas,0,0);
   const d=snap.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;vanishParticles=[];
   for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){const i=(y*w+x)*4;if(d[i+3]<15)continue;const a=Math.random()*Math.PI*2,s=(.7+Math.random()*3.8);vanishParticles.push({x,y,ox:x,oy:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,c:'rgb('+d[i]+','+d[i+1]+','+d[i+2]+')',size:step})}
  }
  vanishState=reform?'reforming':'vanishing';vanishStarted=performance.now();
 }
 function drawVanish(ctx,w,h,time){
  if(vanishState==='visible')return false;
  const p=clamp((time-vanishStarted)/1250,0,1),q=ease(p);
  ctx.fillStyle='#020402';ctx.fillRect(0,0,w,h);
  for(const part of vanishParticles){
   let x,y;
   if(vanishState==='vanishing'){x=part.ox+part.vx*w*.42*q;y=part.oy+part.vy*h*.42*q+q*q*part.size*3}
   else{x=part.ox+part.vx*w*.42*(1-q);y=part.oy+part.vy*h*.42*(1-q)+Math.sin((1-q)*Math.PI)*part.size*3}
   ctx.fillStyle=part.c;ctx.globalAlpha=vanishState==='vanishing'?1-q*.18:.25+.75*q;ctx.fillRect(x,y,part.size,part.size);
  }
  ctx.globalAlpha=1;
  if(p>=1){if(vanishState==='vanishing'){vanishState='gone'}else{vanishState='visible';vanishParticles=[]}}
  return true;
 }
 function draw(ctx,w,h){
  if(!active)return;
  if(!toggle.checked&&effectMode!=='vanish')return;
  const now=performance.now();
  if(effectMode==='vanish'&&vanishState!=='visible'){drawVanish(ctx,w,h,now);return}
  ctx.save();
  for(const hand of detected){
   const pt=screenPoint(hand);
   if(effectMode==='dual')continue;
   for(const point of hand.landmarks){
    const x=($('cameraMirror').checked?1-point.x:point.x)*w,y=point.y*h;
    ctx.fillStyle=hand.open?'rgba(128,255,155,.55)':'rgba(118,220,255,.5)';ctx.fillRect(x-1.5,y-1.5,3,3);
   }
   const x=pt.x*w,y=pt.y*h;ctx.strokeStyle=hand.open?'rgba(125,255,150,.7)':'rgba(120,220,255,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,Math.max(12,w*.018),0,Math.PI*2);ctx.stroke();
  }
  for(let i=particles.length-1;i>=0;i--){
   const p=particles[i];
   if(effectMode==='gravity'&&attractor){p.vx+=(attractor.x-p.x)*.008;p.vy+=(attractor.y-p.y)*.008}
   if(effectMode==='dual'&&attractor){p.vx+=(attractor.x-p.x)*.004;p.vy+=(attractor.y-p.y)*.004}
   if(effectMode==='magnet'&&attractor){p.vx+=(attractor.x-p.x)*.012;p.vy+=(attractor.y-p.y)*.012}
   p.x+=p.vx;p.y+=p.vy;p.vx*=.972;p.vy=p.vy*.972+.018;p.life--;
   if(p.life<=0){particles.splice(i,1);continue}
   ctx.globalAlpha=clamp(p.life/45,0,1);ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.size,p.size);
  }
  ctx.restore();
 }
 async function init(){
  if(!toggle.checked||!active||busy)return;
  const generation=++trackingGeneration;
  busy=true;modelReady=false;lastResultAt=0;firstSendAt=0;sendErrors=0;
  setStatus('loading','HAND TRACKING · LOADING VISION MODEL…');
  try{
   await loadHands();
   if(!active||!toggle.checked||generation!==trackingGeneration)return;
   if(hands){try{await hands.close()}catch{}hands=null}
   const instance=new window.Hands({locateFile:file=>handsBase+file});
   await instance.setOptions({maxNumHands:2,modelComplexity:0,minDetectionConfidence:.58,minTrackingConfidence:.52});
   instance.onResults(results=>{if(active&&generation===trackingGeneration)onResults(results)});
   hands=instance;modelReady=true;
   setStatus('loading','MODEL LOADED · WAITING FOR FIRST CAMERA FRAME…');
   if(!raf)raf=requestAnimationFrame(trackFrame);
  }catch(error){
   if(active&&generation===trackingGeneration)setStatus('error','HAND TRACKING UNAVAILABLE · '+(error.message||'CHECK NETWORK'));
   console.warn('AKVERSE hand tracking:',error);
  }finally{
   if(generation===trackingGeneration)busy=false;
  }
 }
 async function initSegmentation(){
  if(segmentation)return;
  try{
   await loadSegmentation();if(!active||effectMode!=='vanish')return;
   segmentation=new window.SelfieSegmentation({locateFile:file=>segmentationBase+file});
   segmentation.setOptions({modelSelection:0});segmentation.onResults(onSegmentation);
   if(active&&!raf&&!frameLoopBusy)raf=requestAnimationFrame(trackFrame);
  }catch(error){setStatus('warning','PIXEL VANISH UNAVAILABLE · MODEL LOAD FAILED');console.warn('AKVERSE segmentation:',error)}
 }
 async function trackFrame(now){
  if(!active){raf=0;return}
  const generation=trackingGeneration;
  raf=0;
  if(frameLoopBusy&&frameLoopGeneration===generation)return;
  frameLoopBusy=true;frameLoopGeneration=generation;
  try{
   if(toggle.checked&&modelReady&&hands&&video.readyState>=2&&video.videoWidth>0&&now-lastSend>90){
    lastSend=now;if(!firstSendAt)firstSendAt=now;
    try{
     await hands.send({image:video});
     if(!lastResultAt&&now-firstSendAt>8000)setStatus('error','MODEL NOT RESPONDING · CHECK NETWORK OR RELOAD');
     else if(lastResultAt&&now-lastResultAt>3500)setStatus('warning','HAND TRACKING FRAME STALLED · RETRYING…');
    }catch(error){
     sendErrors++;
     setStatus('error','HAND FRAME ERROR · '+(error&&error.message?error.message.slice(0,90):'RETRYING'));
     console.warn('AKVERSE hand frame failed:',error);
    }
   }
   if(effectMode==='vanish'&&segmentation&&video.readyState>=2&&now-lastSegSend>190){
    lastSegSend=now;
    try{await segmentation.send({image:video})}
    catch(error){setStatus('warning','PIXEL VANISH FRAME FAILED · '+(error.message||'RETRYING'));console.warn('Pixel Vanish frame failed',error)}
   }
  }finally{
   if(frameLoopGeneration===generation){
    frameLoopBusy=false;
    if(active&&generation===trackingGeneration&&!raf)raf=requestAnimationFrame(trackFrame);
   }
  }
 }
 function selectEffect(mode){
  effectMode=mode;particles=[];attractor=null;lastDistance=null;previous.clear();lastOpen.clear();lastFist.clear();lastPinch.clear();
  modeButtons.forEach(b=>{const on=b.dataset.cameraEffect===mode;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  if(mode==='vanish'){if(active)initSegmentation();setStatus('loading','PIXEL VANISH · CHECKING PERSON PRESENCE…')}
  else{vanishState='visible';vanishParticles=[];personPresent=true;setStatus('ready','EFFECT SELECTED · '+mode.toUpperCase()+' · SHOW YOUR HAND')}
 }
 function stopTracking(){
  active=false;trackingGeneration++;busy=false;modelReady=false;lastResultAt=0;firstSendAt=0;frameLoopBusy=false;
  detected=[];previous.clear();particles=[];vanishParticles=[];vanishState='visible';lastOpen.clear();lastFist.clear();lastPinch.clear();lastDistance=null;attractor=null;
  if(raf)cancelAnimationFrame(raf);raf=0;
  if(hands){try{hands.close()}catch{}hands=null}
  if(segmentation){try{segmentation.close()}catch{}segmentation=null}
  setStatus('idle','HAND TRACKING · CAMERA STOPPED');
 }
 window.__akverseDrawHandEffects=draw;
 modeButtons.forEach(b=>b.addEventListener('click',()=>selectEffect(b.dataset.cameraEffect)));
 start.addEventListener('click',()=>{stopTracking();active=true;if(toggle.checked)init();if(effectMode==='vanish')initSegmentation();else setStatus('idle','HAND EFFECTS · ENABLED')});
 stop.addEventListener('click',stopTracking);
 toggle.addEventListener('change',()=>{if(!active)return;if(toggle.checked){init();if(effectMode==='vanish')initSegmentation()}else{detected=[];particles=[];if(effectMode!=='vanish'){if(raf)cancelAnimationFrame(raf);raf=0}setStatus('idle',effectMode==='vanish'?'HAND EFFECTS OFF · PIXEL VANISH STILL ACTIVE':'HAND EFFECTS · DISABLED')}});
 auto.addEventListener('change',()=>{if(!auto.checked){particles=[];attractor=null}setStatus('ready',auto.checked?'AUTOMATIC GESTURES · ON':'AUTOMATIC GESTURES · OFF')});
 const cameraState=$('cameraState');
 new MutationObserver(()=>{if(/PERMISSION DENIED|CAMERA ERROR|CAMERA CLOSED/.test(cameraState.textContent))stopTracking()}).observe(cameraState,{childList:true,characterData:true,subtree:true});
 window.addEventListener('pagehide',stopTracking);
})();