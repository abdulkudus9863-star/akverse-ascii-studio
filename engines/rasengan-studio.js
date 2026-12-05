/* AKVERSE RASENGAN STUDIO · Stage 1
 * Local MediaPipe Hands tracking + palm-anchored energy orb.
 * Camera permission is requested only after the user taps Start.
 */
(()=>{'use strict';
 const $=id=>document.getElementById(id),root=$('rasenganStudio');
 if(!root||root.dataset.ready==='1')return;root.dataset.ready='1';
 const video=$('rsVideo'),canvas=$('rsCanvas'),ctx=canvas.getContext('2d'),stage=$('rsStage');
 const status=$('rsStatus'),start=$('rsStart'),stop=$('rsStop'),size=$('rsSize'),sizeOut=$('rsSizeOut'),skeleton=$('rsSkeleton');
 let stream=null,hands=null,active=false,busy=false,raf=0,lastDetect=0,lastDraw=0,lastSeen=0,palm=null,smoothed=null,angle=0;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function say(s){status.textContent=s}
 function resize(){const r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.75);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));canvas.style.width=r.width+'px';canvas.style.height=r.height+'px';ctx.setTransform(d,0,0,d,0,0);draw()}
 function onResults(result){
  const now=performance.now(),lm=result.multiHandLandmarks?.[0];
  if(!lm){if(now-lastSeen>420){palm=null;smoothed=null;say('SHOW ONE OPEN PALM TO THE CAMERA')}return}
  // Stable palm frame from wrist and the four metacarpal bases.
  const center={x:(lm[0].x+lm[5].x+lm[9].x+lm[13].x+lm[17].x)/5,y:(lm[0].y+lm[5].y+lm[9].y+lm[13].y+lm[17].y)/5};
  const across={x:lm[5].x-lm[17].x,y:lm[5].y-lm[17].y};
  const up={x:lm[9].x-lm[0].x,y:lm[9].y-lm[0].y};
  const next={x:1-center.x,y:center.y,angle:Math.atan2(across.y,across.x),tilt:Math.atan2(up.x,up.y),scale:clamp(Math.hypot(across.x,across.y)*2.35,.55,1.5),landmarks:lm};
  if(!smoothed)smoothed={...next};
  else{const delta=Math.hypot(next.x-smoothed.x,next.y-smoothed.y),a=clamp(.18+delta*2.2,.18,.52);smoothed={...next,x:smoothed.x+(next.x-smoothed.x)*a,y:smoothed.y+(next.y-smoothed.y)*a,angle:smoothed.angle+(next.angle-smoothed.angle)*a,tilt:smoothed.tilt+(next.tilt-smoothed.tilt)*a,scale:smoothed.scale+(next.scale-smoothed.scale)*a,landmarks:lm}}
  palm=smoothed;lastSeen=now;say('PALM LOCKED · RASENGAN TRACKING ACTIVE');
 }
 function draw(){
  if(!canvas.width)return;const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);
  if(video.readyState>=2){ctx.save();ctx.translate(w,0);ctx.scale(-1,1);ctx.drawImage(video,0,0,w,h);ctx.restore()}
  if(!palm)return;
  const lm=palm.landmarks;
  if(skeleton.checked){
   const links=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
   ctx.save();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(91,190,255,.9)';ctx.shadowColor='#168fff';ctx.shadowBlur=8;
   for(const [a,b] of links){ctx.beginPath();ctx.moveTo((1-lm[a].x)*w,lm[a].y*h);ctx.lineTo((1-lm[b].x)*w,lm[b].y*h);ctx.stroke()}
   for(const p of lm){ctx.beginPath();ctx.arc((1-p.x)*w,p.y*h,2.2,0,Math.PI*2);ctx.fillStyle='#c4efff';ctx.fill()}
   ctx.restore();
  }
  const x=palm.x*w,y=palm.y*h,rad=Number(size.value)*palm.scale;
  angle+=.025;
  ctx.save();ctx.translate(x,y);ctx.rotate(palm.angle*.35);
  // Soft blue aura and a luminous, shaded orb. Stage 1 focuses on stable anchoring.
  const aura=ctx.createRadialGradient(0,0,rad*.12,0,0,rad*1.8);
  aura.addColorStop(0,'rgba(25,145,255,.32)');aura.addColorStop(.55,'rgba(0,95,255,.13)');aura.addColorStop(1,'rgba(0,30,120,0)');
  ctx.fillStyle=aura;ctx.beginPath();ctx.arc(0,0,rad*1.8,0,Math.PI*2);ctx.fill();
  const orb=ctx.createRadialGradient(-rad*.34,-rad*.4,rad*.04,rad*.08,rad*.08,rad);
  orb.addColorStop(0,'#e5fbff');orb.addColorStop(.16,'#78dcff');orb.addColorStop(.43,'#168cff');orb.addColorStop(.78,'#063cba');orb.addColorStop(1,'#020d48');
  ctx.fillStyle=orb;ctx.shadowColor='#168dff';ctx.shadowBlur=26;ctx.beginPath();ctx.arc(0,0,rad,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  ctx.save();ctx.globalCompositeOperation='screen';ctx.strokeStyle='rgba(176,235,255,.9)';ctx.lineWidth=2;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,rad*(.72+i*.11),rad*(.25+i*.1),angle*(i%2?-.8:1),angle+i*.8,angle+Math.PI*1.55+i*.8);ctx.stroke()}
  ctx.restore();
  const core=ctx.createRadialGradient(-rad*.1,-rad*.12,1,0,0,rad*.43);core.addColorStop(0,'#fff');core.addColorStop(.35,'#a7efff');core.addColorStop(1,'rgba(22,143,255,0)');
  ctx.fillStyle=core;ctx.beginPath();ctx.arc(0,0,rad*.48,0,Math.PI*2);ctx.fill();
  ctx.restore();
 }
 async function loadHands(){
  if(!window.Hands)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js';s.onload=resolve;s.onerror=()=>reject(new Error('MediaPipe failed to load'));document.head.appendChild(s)});
  hands=new Hands({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/'+f});
  hands.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:.55,minTrackingConfidence:.5});hands.onResults(onResults);
 }
 async function loop(now=0){if(!active)return;raf=requestAnimationFrame(loop);if(video.readyState>=2&&video.videoWidth&&now-lastDetect>25&&!busy){lastDetect=now;busy=true;try{await hands.send({image:video})}catch(e){say('TRACKING ERROR · '+e.message)}finally{busy=false}}if(now-lastDraw>16){lastDraw=now;draw()}}
 async function startCamera(){if(active)return;start.disabled=true;say('LOADING MEDIAPIPE HAND TRACKING…');try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera requires HTTPS and a supported browser');await loadHands();stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});video.srcObject=stream;await video.play();active=true;stage.classList.add('running');stop.disabled=false;say('CAMERA ACTIVE · SHOW YOUR OPEN PALM');loop()}catch(e){say('START FAILED · '+e.message);start.disabled=false;stream?.getTracks().forEach(t=>t.stop());stream=null;hands?.close();hands=null}}
 function stopCamera(){active=false;if(raf)cancelAnimationFrame(raf);raf=0;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;hands?.close();hands=null;palm=null;smoothed=null;lastSeen=0;stage.classList.remove('running');stop.disabled=true;start.disabled=false;say('CAMERA OFF · READY');draw()}
 function leave(){stopCamera();root.classList.remove('active');$('home').style.display='block';document.body.classList.remove('rasengan-open')}
 window.openAKRasengan=()=>{stopCamera();$('home').style.display='none';$('studio').classList.remove('active');for(const id of ['liveCameraStudio','arCreativeStudio','airDrawStudio','handFrameStudio'])$(id)?.classList.remove('active');root.classList.add('active');document.body.classList.add('rasengan-open');say('READY · START CAMERA TO BEGIN')};
 $('rsBack').addEventListener('click',leave);start.addEventListener('click',startCamera);stop.addEventListener('click',stopCamera);
 size.addEventListener('input',()=>{sizeOut.textContent=size.value+' PX';draw()});
 const ro=new ResizeObserver(resize);ro.observe(stage);resize();window.addEventListener('pagehide',stopCamera);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCamera()});
})();