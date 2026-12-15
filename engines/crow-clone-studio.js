/* AKVERSE ASCII STUDIO · CROW CLONE LIVE STUDIO
   Local-only camera, MediaPipe segmentation + hand tracking, calibrated gestures.
*/
(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const HANDS_CDN='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/';
 const HANDS_FALLBACK='https://unpkg.com/@mediapipe/hands@0.4.1675469240/';
 const SEG_CDN='https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/';
 const SEG_FALLBACK='https://unpkg.com/@mediapipe/selfie_segmentation@0.1.1675465747/';
 let stream=null,engine=null,hands=null,segmentation=null,raf=0,active=false,starting=false,processing=false;
 let handBase=HANDS_CDN,segBase=SEG_CDN,lastProcess=0,lastGesture=0,gestureSince=0,gestureCandidate='';
 let disappearTemplate=null,reappearTemplate=null,latestHands=[],latestMask=null;
 let generation=0,frameCount=0,lastStatus='';
 const video=$('crowVideo'),canvas=$('crowOutput'),preview=$('crowPreview'),status=$('crowStatus');
 const ctx=canvas.getContext('2d',{alpha:false});
 const setStatus=(message,state='info')=>{if(status){status.textContent=message;status.dataset.state=state}};
 function loadScript(bases,file,ready){
  return new Promise(async(resolve,reject)=>{
   if(ready()){resolve(bases[0]);return}
   let failure=null;
   for(const base of bases){
    const script=document.createElement('script');script.src=base+file;script.crossOrigin='anonymous';
    try{
     await new Promise((ok,no)=>{
      let settled=false;const finish=(fn,value)=>{if(settled)return;settled=true;clearTimeout(timer);script.onload=null;script.onerror=null;fn(value)};
      const timer=setTimeout(()=>finish(no,new Error('Vision model load timed out')),18000);
      script.onload=()=>ready()?finish(ok):finish(no,new Error('Vision library did not initialize'));
      script.onerror=()=>finish(no,new Error('Could not load '+file));document.head.appendChild(script);
     });
     if(ready()){resolve(base);return}
    }catch(error){failure=error;script.remove()}
   }
   reject(failure||new Error('Vision libraries unavailable'));
  });
 }
 function descriptor(hand){
  const points=hand.landmarks,wrist=points[0],scale=Math.max(.001,Math.hypot(points[5].x-points[17].x,points[5].y-points[17].y));
  return points.map(p=>[(p.x-wrist.x)/scale,(p.y-wrist.y)/scale]);
 }
 function captureTemplate(){
  if(latestHands.length!==2)return null;
  return latestHands.slice().sort((a,b)=>a.center.x-b.center.x).map(descriptor);
 }
 function templateDistance(a,b){
  if(!a||!b||a.length!==2||b.length!==2)return Infinity;
  let total=0,count=0;
  for(let h=0;h<2;h++)for(let p=0;p<21;p++)for(let axis=0;axis<2;axis++){
   const delta=a[h][p][axis]-b[h][p][axis];total+=delta*delta;count++;
  }
  return Math.sqrt(total/count);
 }
 function matchTemplate(template){
  const current=captureTemplate();if(!template||!current)return false;
  // Account for MediaPipe's occasionally swapped left/right hand ordering.
  return Math.min(templateDistance(template,current),templateDistance(template,[current[1],current[0]]))<.19;
 }
 function updateGesture(){
  if(!active||engine?.getState()==='disappearing'||engine?.getState()==='reappearing')return;
  const now=performance.now();
  const disappear=matchTemplate(disappearTemplate),reappear=matchTemplate(reappearTemplate);
  let candidate='';
  if(engine?.getState()==='visible'&&disappear)candidate='disappear';
  if(engine?.getState()==='hidden'&&reappear)candidate='reappear';
  if(!candidate){gestureCandidate='';gestureSince=0;return}
  if(candidate!==gestureCandidate){gestureCandidate=candidate;gestureSince=now;return}
  if(now-gestureSince>850&&now-lastGesture>1800){
   const ok=candidate==='disappear'?engine.beginDisappear(now):engine.beginReappear(now);
   if(ok){lastGesture=now;gestureCandidate='';gestureSince=0;setStatus(candidate==='disappear'?'HAND SEAL DETECTED · CROW DISSOLUTION':'RETURN SEAL DETECTED · RECONSTRUCTING','active')}
  }
 }
 function onHands(results){
  if(!active)return;
  const landmarks=results.multiHandLandmarks||[];
  latestHands=landmarks.slice(0,2).map((points,index)=>({landmarks:points,center:{x:(points[0].x+points[9].x)/2,y:(points[0].y+points[9].y)/2},index}));
  updateGesture();
  if(!latestHands.length&&engine?.getState()==='visible')setStatus('CAMERA LIVE · SHOW BOTH HANDS TO TRIGGER CALIBRATED SEALS','active');
 }
 function onSegmentation(results){
  if(!active||!results.segmentationMask)return;
  latestMask=results.segmentationMask;
 }
 async function initModels(){
  setStatus('LOADING HAND TRACKING AND PERSON SEGMENTATION…','loading');
  handBase=await loadScript([HANDS_CDN,HANDS_FALLBACK],'hands.js',()=>!!window.Hands);
  segBase=await loadScript([SEG_CDN,SEG_FALLBACK],'selfie_segmentation.js',()=>!!window.SelfieSegmentation);
  hands=new window.Hands({locateFile:file=>handBase+file});
  hands.setOptions({maxNumHands:2,modelComplexity:1,minDetectionConfidence:.62,minTrackingConfidence:.58});
  hands.onResults(onHands);
  segmentation=new window.SelfieSegmentation({locateFile:file=>segBase+file});
  segmentation.setOptions({modelSelection:1,selfieMode:false});
  segmentation.onResults(onSegmentation);
 }
 async function start(){
  if(active||starting)return;
  starting=true;const myGeneration=++generation;
  $('crowStart').disabled=true;setStatus('REQUESTING CAMERA PERMISSION…','loading');
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera API unavailable. Open this site over HTTPS in a supported browser.');
   stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:1280},height:{ideal:720},frameRate:{ideal:24,max:30}}});
   if(myGeneration!==generation){stream.getTracks().forEach(t=>t.stop());stream=null;return}
   video.srcObject=stream;await video.play();
   await initModels();
   if(myGeneration!==generation)throw new DOMException('Camera start cancelled','AbortError');
   engine=window.AKCreateCrowCloneEngine?window.AKCreateCrowCloneEngine({canvas,duration:Number($('crowDuration').value),density:Number($('crowDensity').value)}):null;
   if(!engine)throw new Error('Crow Clone rendering engine did not load');
   active=true;starting=false;$('crowStop').disabled=false;
   $('crowPlaceholder').hidden=true;preview.classList.add('is-live');
   setStatus('LIVE · CALIBRATE BOTH HAND SEALS BEFORE USING GESTURES','active');
   raf=requestAnimationFrame(loop);
  }catch(error){
   starting=false;
   await stop(error?.name==='AbortError'?'CAMERA START CANCELLED':'START FAILED · '+(error?.message||'UNKNOWN ERROR'));
  }
 }
 async function loop(now){
  if(!active)return;
  raf=requestAnimationFrame(loop);
  if(processing||now-lastProcess<75||video.readyState<2)return;
  processing=true;lastProcess=now;
  try{
   await hands.send({image:video});
   await segmentation.send({image:video});
   if(latestMask)engine.updateFrame(video,latestMask);
   engine.render(now);
   frameCount++;
   if(frameCount%100===0&&engine.getState()==='hidden')setStatus('YOU ARE HIDDEN · PERFORM YOUR CALIBRATED RETURN SEAL','active');
  }catch(error){setStatus('VISION FRAME ERROR · '+(error?.message||'RETRY CAMERA'),'error')}
  finally{processing=false}
 }
 async function stop(message='CAMERA STOPPED'){
  generation++;active=false;starting=false;
  if(raf)cancelAnimationFrame(raf);raf=0;
  if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
  video.pause();video.srcObject=null;
  try{if(hands?.close)await hands.close()}catch{}
  try{if(segmentation?.close)await segmentation.close()}catch{}
  hands=null;segmentation=null;latestHands=[];latestMask=null;processing=false;
  if(engine){engine.dispose();engine=null}
  ctx.clearRect(0,0,canvas.width,canvas.height);
  $('crowStart').disabled=false;$('crowStop').disabled=true;
  $('crowPlaceholder').hidden=false;preview.classList.remove('is-live');
  setStatus(message,'info');
 }
 function calibrate(which){
  const template=captureTemplate();
  if(!template){setStatus('CALIBRATION NEEDS TWO CLEARLY VISIBLE HANDS','error');return}
  if(which==='disappear'){disappearTemplate=template;$('crowDisappearCal').textContent='DISAPPEAR SEAL · CALIBRATED';}
  else{reappearTemplate=template;$('crowReappearCal').textContent='RETURN SEAL · CALIBRATED';}
  setStatus(which.toUpperCase()+' GESTURE SAVED · HOLD THE SAME POSE FOR ABOUT 1 SECOND','active');
 }
 function manualDisappear(){if(!engine)return;const ok=engine.beginDisappear();setStatus(ok?'MANUAL DISAPPEARANCE STARTED':'DISAPPEARANCE NOT AVAILABLE · CHECK CAMERA AND MASK','active')}
 function manualReappear(){if(!engine)return;const ok=engine.beginReappear();setStatus(ok?'MANUAL REAPPEARANCE STARTED':'REAPPEARANCE NOT AVAILABLE · PERSON MASK REQUIRED','active')}
 $('crowStart').addEventListener('click',start);
 $('crowStop').addEventListener('click',()=>stop());
 $('crowBack').addEventListener('click',()=>stop());
 $('crowDisappearCal').addEventListener('click',()=>calibrate('disappear'));
 $('crowReappearCal').addEventListener('click',()=>calibrate('reappear'));
 $('crowDisappear').addEventListener('click',manualDisappear);
 $('crowReappear').addEventListener('click',manualReappear);
 $('crowReset').addEventListener('click',()=>{engine?.reset();setStatus('EFFECT RESET · PERSON VISIBLE','active')});
 $('crowDuration').addEventListener('input',()=>{const value=Number($('crowDuration').value);$('crowDurationValue').textContent=(value/1000).toFixed(1)+' s';if(engine)engine.setOptions({duration:value})});
 $('crowDensity').addEventListener('input',()=>{const value=Number($('crowDensity').value);$('crowDensityValue').textContent=value.toFixed(1)+'×';if(engine)engine.setOptions({density:value})});
 window.addEventListener('pagehide',()=>{void stop('CAMERA CLOSED')});
 window.openAKCrowClone=()=>{section.hidden=false;section.classList.add('active');document.getElementById('home').style.setProperty('display','none','important');window.scrollTo({top:0,behavior:'smooth'})};
 window.stopAKCrowClone=stop;
})();