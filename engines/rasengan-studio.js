/* AKVERSE RASENGAN STUDIO · Stage 1
 * Local MediaPipe Hands tracking + palm-anchored energy orb.
 * Camera permission is requested only after the user taps Start.
 */
(()=>{'use strict';
 const $=id=>document.getElementById(id),root=$('rasenganStudio');
 if(!root||root.dataset.ready==='1')return;root.dataset.ready='1';
 const video=$('rsVideo'),canvas=$('rsCanvas'),ctx=canvas.getContext('2d'),stage=$('rsStage');
 const status=$('rsStatus'),start=$('rsStart'),stop=$('rsStop'),size=$('rsSize'),sizeOut=$('rsSizeOut'),skeleton=$('rsSkeleton');
 let stream=null,hands=null,active=false,busy=false,raf=0,lastDetect=0,lastDraw=0,lastSeen=0,palm=null,smoothed=null,angle=0,particles=[],lastFrame=0,handVelocity=0,palmSideSign=0,charge=0,charging=false,blasts=[];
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
  const openness=clamp(([4,8,12,16,20].reduce((v,i)=>v+Math.hypot(lm[i].x-lm[0].x,lm[i].y-lm[0].y),0)/5)/Math.max(.001,Math.hypot(across.x,across.y))*1.35,.25,1.25);
  // Calibrate the visible palm side on the first clear frame. The projected palm normal reverses when the hand is turned over.
  const palmNormalZ=(lm[5].x-lm[0].x)*(lm[17].y-lm[0].y)-(lm[5].y-lm[0].y)*(lm[17].x-lm[0].x);
  if(!palmSideSign&&Math.abs(palmNormalZ)>.00008)palmSideSign=Math.sign(palmNormalZ);
  const palmFacing=!palmSideSign||palmNormalZ*palmSideSign>.000035;
  const palmWidth=Math.max(.001,Math.hypot(across.x,across.y)),pinchDistance=Math.hypot(lm[4].x-lm[8].x,lm[4].y-lm[8].y)/palmWidth;
  const gesture=pinchDistance<.34?'PINCH':openness<.72?'FIST':openness>.92?'OPEN':'NEUTRAL';
  const next={x:1-center.x,y:center.y,angle:Math.atan2(across.y,across.x),tilt:Math.atan2(up.x,up.y),scale:clamp(palmWidth*2.35,.55,1.5),openness,palmFacing,gesture,landmarks:lm};
  if(!smoothed)smoothed={...next};
  else{const delta=Math.hypot(next.x-smoothed.x,next.y-smoothed.y),a=clamp(.18+delta*2.2,.18,.52);handVelocity=handVelocity*.72+delta*.28;smoothed={...next,x:smoothed.x+(next.x-smoothed.x)*a,y:smoothed.y+(next.y-smoothed.y)*a,angle:smoothed.angle+(next.angle-smoothed.angle)*a,tilt:smoothed.tilt+(next.tilt-smoothed.tilt)*a,scale:smoothed.scale+(next.scale-smoothed.scale)*a,openness:smoothed.openness+(next.openness-smoothed.openness)*.2,landmarks:lm}}
  palm=smoothed;lastSeen=now;
  if(palmFacing){
   if(gesture==='FIST'){charging=true;charge=clamp(charge+.018,0,1);say('RASENGAN CHARGING · '+Math.round(charge*100)+'%');}
   else if(charging&&gesture==='OPEN'){if(charge>.16)blasts.push({x:(1-center.x),y:center.y,life:1,r:0,power:charge});charging=false;charge=0;say('RASENGAN RELEASED · ENERGY BURST');}
   else if(gesture==='PINCH')say('PINCH CONTROL · PRECISION MODE');
   else if(gesture==='OPEN')say('PALM LOCKED · FIST TO CHARGE · OPEN TO RELEASE');
   else say('PALM TRACKING · MAKE A FIST TO CHARGE');
  }else say('TURN YOUR PALM TOWARD THE CAMERA');
 }
 function draw(){
  if(!canvas.width)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,now=performance.now(),dt=Math.min(34,now-(lastFrame||now));lastFrame=now;
  ctx.clearRect(0,0,w,h);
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
  if(!palm.palmFacing){charge=0;charging=false;say('TURN YOUR PALM TOWARD THE CAMERA');return;}
  const x=palm.x*w,y=palm.y*h,openness=palm.openness||.8;
  const rad=Number(size.value)*palm.scale*(.78+openness*.30)*(1+charge*.62),motion=clamp(handVelocity*22,0,1);
  angle+=.035+motion*.08+charge*.055;
  ctx.save();ctx.translate(x,y);ctx.rotate(palm.angle*.35);
  const pulse=1+Math.sin(now*.006)*.055+charge*.16;
  const aura=ctx.createRadialGradient(0,0,rad*.08,0,0,rad*2.25*pulse);
  aura.addColorStop(0,'rgba(75,195,255,.42)');aura.addColorStop(.32,'rgba(20,130,255,.25)');aura.addColorStop(.7,'rgba(0,75,255,.10)');aura.addColorStop(1,'rgba(0,30,120,0)');
  ctx.fillStyle=aura;ctx.beginPath();ctx.arc(0,0,rad*2.25*pulse,0,Math.PI*2);ctx.fill();
  ctx.save();ctx.globalCompositeOperation='screen';ctx.shadowColor='#36baff';ctx.shadowBlur=14;
  for(let i=0;i<4;i++){ctx.save();ctx.rotate(angle*(i%2?-1:1)*(i+1)*.24);ctx.strokeStyle=['rgba(150,232,255,.9)','rgba(30,150,255,.85)','rgba(185,245,255,.65)','rgba(48,180,255,.75)'][i];ctx.lineWidth=i===0?2.4:1.25;ctx.setLineDash(i%2?[5,7]:[rad*.22,rad*.08]);ctx.beginPath();ctx.ellipse(0,0,rad*(1.05+i*.13),rad*(.42+i*.075),palm.tilt*.65,0,Math.PI*2);ctx.stroke();ctx.restore()}
  ctx.setLineDash([]);ctx.restore();
  const orb=ctx.createRadialGradient(-rad*.36,-rad*.42,rad*.025,rad*.05,rad*.08,rad);
  orb.addColorStop(0,'#fff');orb.addColorStop(.12,'#c7f5ff');orb.addColorStop(.3,'#55caff');orb.addColorStop(.55,'#087cff');orb.addColorStop(.82,'#063bba');orb.addColorStop(1,'#01092f');
  ctx.fillStyle=orb;ctx.shadowColor='#168dff';ctx.shadowBlur=34;ctx.beginPath();ctx.arc(0,0,rad,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  ctx.save();ctx.beginPath();ctx.arc(0,0,rad*.94,0,Math.PI*2);ctx.clip();ctx.globalCompositeOperation='screen';
  for(let i=0;i<7;i++){const phase=angle*(i%2?-.9:1)+i*.88;ctx.beginPath();ctx.ellipse(Math.cos(phase)*rad*.12,Math.sin(phase*1.3)*rad*.12,rad*(.32+(i%3)*.13),rad*(.07+(i%2)*.035),phase,0,Math.PI*2);ctx.strokeStyle=i%2?'rgba(210,250,255,.78)':'rgba(65,190,255,.9)';ctx.lineWidth=1.5+(i%3)*.7;ctx.shadowColor='#70dfff';ctx.shadowBlur=12;ctx.stroke()}
  const core=ctx.createRadialGradient(-rad*.08,-rad*.1,1,0,0,rad*.53);core.addColorStop(0,'#fff');core.addColorStop(.2,'#d6faff');core.addColorStop(.48,'rgba(104,220,255,.95)');core.addColorStop(1,'rgba(12,111,255,0)');ctx.fillStyle=core;ctx.beginPath();ctx.arc(0,0,rad*.55,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';
  for(let k=0;k<5;k++){const a=angle*1.7+k*Math.PI*2/5,reach=rad*(1.12+Math.sin(now*.009+k)*.13);ctx.beginPath();ctx.moveTo(Math.cos(a)*rad*.78,Math.sin(a)*rad*.78);for(let j=1;j<=5;j++){const t=j/5,aa=a+(Math.random()-.5)*.55;ctx.lineTo(Math.cos(aa)*reach*t,Math.sin(aa)*reach*t)}ctx.strokeStyle=k%2?'rgba(89,202,255,.9)':'rgba(220,250,255,.9)';ctx.lineWidth=1+Math.random()*1.4;ctx.shadowColor='#27aaff';ctx.shadowBlur=12;ctx.stroke()}
  ctx.restore();
  const emit=Math.min(5,1+Math.floor(motion*4));for(let i=0;i<emit;i++)particles.push({a:Math.random()*Math.PI*2,r:rad*(.9+Math.random()*.85),life:.55+Math.random()*.45,spin:(Math.random()-.5)*.035,size:1+Math.random()*2.2});
  if(particles.length>150)particles.splice(0,particles.length-150);
  ctx.save();ctx.globalCompositeOperation='lighter';for(const p of particles){p.a+=p.spin*(dt||16);p.life-=.009+motion*.012;const px=Math.cos(p.a)*p.r,py=Math.sin(p.a)*p.r*.68;ctx.globalAlpha=clamp(p.life,0,1);ctx.fillStyle='#a9efff';ctx.shadowColor='#35aaff';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(px,py,p.size,0,Math.PI*2);ctx.fill()}ctx.restore();particles=particles.filter(p=>p.life>0);
  if(motion>.18){ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<4;i++){const a=Math.random()*Math.PI*2,rr=rad*(1.2+Math.random()*.8);ctx.strokeStyle='rgba(75,190,255,.48)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);ctx.lineTo(Math.cos(a)*rr*(1+motion*.5),Math.sin(a)*rr*(1+motion*.5));ctx.stroke()}ctx.restore()}
  ctx.restore();
  // Expanding release shockwaves are independent of the hand pose and fade smoothly.
  ctx.save();ctx.globalCompositeOperation='screen';
  for(const b of blasts){b.r+=(2.8+b.power*7);b.life-=.035;ctx.globalAlpha=clamp(b.life,0,1);for(let ring=0;ring<3;ring++){ctx.beginPath();ctx.arc(b.x*w,b.y*h,b.r*(.55+ring*.28),0,Math.PI*2);ctx.strokeStyle=ring===0?'rgba(205,247,255,.95)':'rgba(50,165,255,.72)';ctx.lineWidth=Math.max(1,3-ring*.6);ctx.shadowColor='#42baff';ctx.shadowBlur=18;ctx.stroke()}}ctx.restore();blasts=blasts.filter(b=>b.life>0);
 }
 async function loadHands(){
  if(!window.Hands)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js';s.onload=resolve;s.onerror=()=>reject(new Error('MediaPipe failed to load'));document.head.appendChild(s)});
  hands=new Hands({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/'+f});
  hands.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:.55,minTrackingConfidence:.5});hands.onResults(onResults);
 }
 async function loop(now=0){if(!active)return;raf=requestAnimationFrame(loop);if(video.readyState>=2&&video.videoWidth&&now-lastDetect>25&&!busy){lastDetect=now;busy=true;try{await hands.send({image:video})}catch(e){say('TRACKING ERROR · '+e.message)}finally{busy=false}}if(now-lastDraw>16){lastDraw=now;draw()}}
 async function startCamera(){if(active)return;palmSideSign=0;start.disabled=true;say('LOADING MEDIAPIPE HAND TRACKING…');try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera requires HTTPS and a supported browser');await loadHands();stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});video.srcObject=stream;await video.play();active=true;stage.classList.add('running');stop.disabled=false;say('CAMERA ACTIVE · SHOW YOUR OPEN PALM');loop()}catch(e){say('START FAILED · '+e.message);start.disabled=false;stream?.getTracks().forEach(t=>t.stop());stream=null;hands?.close();hands=null}}
 function stopCamera(){active=false;if(raf)cancelAnimationFrame(raf);raf=0;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;hands?.close();hands=null;palm=null;smoothed=null;particles=[];blasts=[];handVelocity=0;palmSideSign=0;charge=0;charging=false;lastSeen=0;stage.classList.remove('running');stop.disabled=true;start.disabled=false;say('CAMERA OFF · READY');draw()}
 function leave(){stopCamera();root.classList.remove('active');$('home').style.setProperty('display','block','important');document.body.classList.remove('rasengan-open')}
 window.openAKRasengan=()=>{stopCamera();$('home').style.setProperty('display','none','important');$('studio').classList.remove('active');for(const id of ['liveCameraStudio','arCreativeStudio','airDrawStudio','handFrameStudio'])$(id)?.classList.remove('active');root.classList.add('active');document.body.classList.add('rasengan-open');say('READY · START CAMERA TO BEGIN')};
 $('rsBack').addEventListener('click',leave);start.addEventListener('click',startCamera);stop.addEventListener('click',stopCamera);
 size.addEventListener('input',()=>{sizeOut.textContent=size.value+' PX';draw()});
 const ro=new ResizeObserver(resize);ro.observe(stage);resize();window.addEventListener('pagehide',stopCamera);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCamera()});
})();