/* AKVERSE HAND FRAME · two-hand frame VFX
 * Local browser camera + MediaPipe Hands; camera starts only after consent.
 */
(()=>{'use strict';
 const $=id=>document.getElementById(id),root=$('handFrameStudio');if(!root||root.dataset.ready==='1')return;root.dataset.ready='1';
 const video=$('hfVideo'),canvas=$('hfCanvas'),ctx=canvas.getContext('2d'),stage=$('hfStage'),status=$('hfStatus'),start=$('hfStart'),stop=$('hfStop');
 const filter=$('hfFilter'),intensity=$('hfIntensity'),intensityOut=$('hfIntensityOut'),beat=$('hfBeat');
 if(filter&&!filter.querySelector('option[value="fusion"]')){const option=document.createElement('option');option.value='fusion';option.textContent='FUSION · ALL EFFECTS';filter.appendChild(option)}
 let stream=null,tracker=null,active=false,raf=0,busy=false,lastDetect=0,lastRender=0,frame=null,smoothed=null,lastValidAt=0,face=null,mode='grid',fusionIndex=0,fusionStartedAt=0;
 const off=document.createElement('canvas'),octx=off.getContext('2d',{willReadFrequently:true});
 function say(s){status.textContent=s}
 function resize(){const r=stage.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(d,0,0,d,0,0);off.width=canvas.width;off.height=canvas.height;render()}
 function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
 function handleResults(res){
  const now=performance.now(),hands=res.multiHandLandmarks||[];
  if(hands.length<2){
   // Briefly hold the last reliable frame through a single missed detection.
   if(now-lastValidAt>520){frame=null;smoothed=null;say(hands.length===1?'1 HAND FOUND · BRING YOUR OTHER HAND INTO VIEW':'SHOW BOTH HANDS · PALMS FACING CAMERA')}
   render();return;
  }
  // Use the full hand silhouettes, not only four fingertip points.
  // Fingertips alone often sit on almost the same horizontal line, producing
  // a paper-thin box that the old minimum-height check rejected.
  const pts=[];
  hands.slice(0,2).forEach(lm=>lm.forEach(p=>pts.push({x:1-p.x,y:p.y})));
  const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),pad=.025;
  const box={l:clamp(Math.min(...xs)-pad,0,1),r:clamp(Math.max(...xs)+pad,0,1),t:clamp(Math.min(...ys)-pad,0,1),b:clamp(Math.max(...ys)+pad,0,1)};
  if(box.r-box.l<.16||box.b-box.t<.16){if(now-lastValidAt>520){frame=null;smoothed=null}say('MOVE BOTH HANDS FURTHER APART');render();return}
  const next={l:box.l,r:box.r,t:box.t,b:box.b};
  if(!smoothed)smoothed=next;
  else{
   const movement=Math.max(Math.abs(next.l-smoothed.l),Math.abs(next.r-smoothed.r),Math.abs(next.t-smoothed.t),Math.abs(next.b-smoothed.b));
   // Smooth small tracking noise, but respond more quickly to intentional hand movement.
   const alpha=clamp(.14+movement*2.0,.14,.50);
   smoothed={l:smoothed.l+(next.l-smoothed.l)*alpha,r:smoothed.r+(next.r-smoothed.r)*alpha,t:smoothed.t+(next.t-smoothed.t)*alpha,b:smoothed.b+(next.b-smoothed.b)*alpha};
  }
  lastValidAt=now;frame=smoothed;say('HAND FRAME ACTIVE · '+filter.value.toUpperCase());render();
 }
 function filterName(){return filter.value}
 const fusionSequence=['grid','heat','blue','purple','solar','spot'];
 function activeVisualFilter(now){if(filterName()!=='fusion')return {name:filterName(),fade:0};const step=2600,fadeMs=360,elapsed=Math.max(0,now-fusionStartedAt),index=Math.floor(elapsed/step)%fusionSequence.length,within=elapsed%step;fusionIndex=index;return {name:fusionSequence[index],fade:within<fadeMs?1-within/fadeMs:within>step-fadeMs?(within-(step-fadeMs))/fadeMs:0};}
 function render(){
  if(!canvas.width)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);
  if(video.readyState>=2){ctx.save();ctx.translate(w,0);ctx.scale(-1,1);ctx.drawImage(video,0,0,w,h);ctx.restore()}
  if(!frame)return;
  const x=frame.l*w,y=frame.t*h,fw=(frame.r-frame.l)*w,fh=(frame.b-frame.t)*h;
  octx.clearRect(0,0,off.width,off.height);octx.save();
  const d=Math.min(devicePixelRatio||1,2),ow=off.width,oh=off.height;
  octx.translate(ow,0);octx.scale(-1,1);
  const fusion=activeVisualFilter(performance.now()),f=fusion.name,v=Number(intensity.value)/100;
  if(f==='heat')octx.filter='contrast('+(1.5+v)+') saturate('+(2.2+v*2)+') hue-rotate('+(190+v*80)+'deg)';
  else if(f==='blue')octx.filter='grayscale(1) contrast('+(2+v*2)+') brightness(.9) sepia(1) hue-rotate(155deg) saturate(4)';
  else if(f==='purple')octx.filter='grayscale(1) contrast('+(2+v*2)+') brightness(.45) sepia(1) hue-rotate(225deg) saturate(5)';
  else if(f==='solar')octx.filter='invert(1) sepia(1) saturate(5) hue-rotate(330deg) contrast('+(1.6+v)+')';
  else if(f==='spot')octx.filter='brightness(1.35) contrast(1.2) saturate(1.15)';
  else octx.filter='grayscale(1) contrast(1.8)';
  octx.globalAlpha=1;octx.globalCompositeOperation='source-over';octx.drawImage(video,0,0,ow,oh);octx.restore();
  ctx.save();ctx.beginPath();ctx.rect(x,y,fw,fh);ctx.clip();ctx.drawImage(off,0,0,w,h);
  if(f==='grid'){ctx.strokeStyle='rgba(220,255,225,.55)';ctx.lineWidth=.7;for(let gx=x;gx<x+fw;gx+=14){ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx,y+fh);ctx.stroke()}for(let gy=y;gy<y+fh;gy+=14){ctx.beginPath();ctx.moveTo(x,gy);ctx.lineTo(x+fw,gy);ctx.stroke()}}
  if(f==='blue'||f==='purple'){ctx.globalCompositeOperation='screen';ctx.strokeStyle=f==='purple'?'#ce76ff':'#54dfff';ctx.lineWidth=1.2;for(let i=0;i<Math.min(fw,fh);i+=12){ctx.beginPath();ctx.moveTo(x+i,y);ctx.lineTo(x+fw,y+i);ctx.stroke()}}
  if(f==='spot'){const g=ctx.createRadialGradient(x+fw/2,y+fh/2,Math.min(fw,fh)*.12,x+fw/2,y+fh/2,Math.max(fw,fh)*.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.8)');ctx.fillStyle=g;ctx.fillRect(x,y,fw,fh)}
  ctx.restore();if(fusion.fade>0){ctx.save();ctx.beginPath();ctx.rect(x,y,fw,fh);ctx.clip();ctx.fillStyle='rgba(0,0,0,'+Math.min(.72,fusion.fade*.72)+')';ctx.fillRect(x,y,fw,fh);ctx.restore()}ctx.save();ctx.strokeStyle='#8dff9a';ctx.lineWidth=2;ctx.shadowColor='#8dff9a';ctx.shadowBlur=12;ctx.strokeRect(x,y,fw,fh);ctx.restore();
 }
 async function loadHands(){if(!window.Hands)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js';s.onload=resolve;s.onerror=()=>reject(new Error('Hand tracking model failed to load'));document.head.appendChild(s)});tracker=new Hands({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/'+f});tracker.setOptions({maxNumHands:2,modelComplexity:0,minDetectionConfidence:.48,minTrackingConfidence:.48});tracker.onResults(handleResults)}
 async function loop(now=0){if(!active)return;raf=requestAnimationFrame(loop);if(video.readyState>=2&&video.videoWidth>0&&now-lastDetect>33&&!busy){lastDetect=now;busy=true;try{await tracker.send({image:video})}catch(e){say('TRACKING ERROR · '+e.message)}finally{busy=false}}if(now-lastRender>30){lastRender=now;render()}}
 async function startCamera(){if(active)return;start.disabled=true;say('LOADING HAND TRACKING…');try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera requires HTTPS and a supported browser');await loadHands();stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});video.srcObject=stream;await video.play();active=true;stage.classList.add('running');stop.disabled=false;say('CAMERA ACTIVE · FORM A RECTANGLE WITH BOTH HANDS');loop()}catch(e){say('START FAILED · '+e.message);start.disabled=false;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;if(tracker){tracker.close();tracker=null}}}
 function stopCamera(){active=false;if(raf)cancelAnimationFrame(raf);raf=0;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;if(tracker){tracker.close();tracker=null}frame=null;smoothed=null;lastValidAt=0;stage.classList.remove('running');stop.disabled=true;start.disabled=false;say('CAMERA OFF · PERMISSION NOT IN USE');render()}
 function leave(){stopCamera();root.classList.remove('active');$('home').style.setProperty('display','block','important');document.body.classList.remove('hand-frame-open')}
 window.openAKHandFrame=()=>{if(window.openAKAirDraw){}stopCamera();$('home').style.setProperty('display','none','important');$('studio').classList.remove('active');$('liveCameraStudio').classList.remove('active');$('arCreativeStudio').classList.remove('active');$('airDrawStudio').classList.remove('active');root.classList.add('active');document.body.classList.add('hand-frame-open');say('READY · START CAMERA TO BEGIN')};
 $('hfBack').addEventListener('click',leave);start.addEventListener('click',startCamera);stop.addEventListener('click',stopCamera);
 filter.addEventListener('change',()=>{if(filter.value==='fusion'){fusionStartedAt=performance.now();fusionIndex=0;say('FUSION SEQUENCE · GRID → HEAT → NEON → SOLAR → SPOTLIGHT')}else say('FILTER · '+filter.value.toUpperCase());render()});intensity.addEventListener('input',()=>{intensityOut.textContent=intensity.value+'%';render()});
 beat.addEventListener('change',()=>say(beat.checked?'AUDIO REACTIVE MODE · COMING IN A LATER BUILD':'MANUAL FILTER MODE'));
 const ro=new ResizeObserver(resize);ro.observe(stage);resize();window.addEventListener('pagehide',stopCamera);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCamera()});
})();