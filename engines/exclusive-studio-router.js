/* AKVERSE ASCII STUDIO — central, exclusive studio lifecycle.
   Keep this loaded after every studio engine. */
(()=>{'use strict';
 if(window.__akExclusiveStudioRouterV2)return;
 window.__akExclusiveStudioRouterV2=true;
 const $=id=>document.getElementById(id);
 const panels=['studio','liveCameraStudio','arCreativeStudio','airDrawStudio','handFrameStudio','rasenganStudio','particleMorphStudio','crowCloneStudio','eyeVisionStudio'];
 const stopButtons=['cameraStop','arStop','airStop','hfStop','rsStop','pmStop','crowStop','eyeStop'];
 const startButtons=['cameraStart','arStart','airStart','hfStart','rsStart','pmStart','crowStart'];
 const bodyClasses=['ar-studio-open','air-draw-open','hand-frame-open','rasengan-open','particle-morph-open','live-camera-open','camera-studio-open','crow-clone-open','eye-vision-open'];
 const routes={
  openAKStudio:'studio',
  openAKLiveCamera:'liveCameraStudio',
  openAKARStudio:'arCreativeStudio',
  openAKAirDraw:'airDrawStudio',
  openAKHandFrame:'handFrameStudio',
  openAKRasengan:'rasenganStudio',
  openAKParticleMorph:'particleMorphStudio',
  openAKCrowClone:'crowCloneStudio',
  openAKEyeVision:'eyeVisionStudio'
 };
 // A camera request may still be pending while an engine loads its dependencies.
 // Invalidate the initiating click on every navigation/stop, and stop any stream
 // that resolves after that invalidation.
 let cameraGeneration=0;
 const cameraStreams=new Map();
 window.__akverseCameraIntentGeneration=null;
 function cancelPendingCameraStarts(){
  cameraGeneration++;
  for(const [generation,streams] of cameraStreams){
   if(generation<cameraGeneration){
    for(const stream of streams)stream.getTracks().forEach(track=>track.stop());
    cameraStreams.delete(generation);
   }
  }
 }
 const mediaDevices=navigator.mediaDevices;
 const nativeGetUserMedia=mediaDevices&&typeof mediaDevices.getUserMedia==='function'
  ?mediaDevices.getUserMedia.bind(mediaDevices):null;
 if(nativeGetUserMedia){
  try{
   mediaDevices.getUserMedia=function(){
    const generation=window.__akverseCameraIntentGeneration;
    if(generation===null)return nativeGetUserMedia.apply(null,arguments);
    if(generation!==cameraGeneration)return Promise.reject(new DOMException('Camera start cancelled by navigation','AbortError'));
    return nativeGetUserMedia.apply(null,arguments).then(stream=>{
     if(generation!==cameraGeneration){
      stream.getTracks().forEach(track=>track.stop());
      throw new DOMException('Camera start cancelled by navigation','AbortError');
     }
     let streams=cameraStreams.get(generation);if(!streams){streams=new Set();cameraStreams.set(generation,streams)}streams.add(stream);
     return stream;
    });
   };
  }catch(error){console.warn('Camera lifecycle guard could not wrap getUserMedia:',error)}
 }
 for(const id of startButtons){
  const button=$(id);
  if(button)button.addEventListener('click',()=>{window.__akverseCameraIntentGeneration=cameraGeneration},{capture:true});
 }
 for(const id of stopButtons){
  const button=$(id);
  if(button)button.addEventListener('click',cancelPendingCameraStarts,{capture:true});
 }
 function setHome(visible){
  const h=$('home');
  if(h)h.style.setProperty('display',visible?'block':'none','important');
  if(h)h.setAttribute('aria-hidden',String(!visible));
 }
 function stopAllStudios(){
  for(const id of stopButtons){
   const button=$(id);
   if(button&&!button.disabled){try{button.click()}catch(error){console.error('Studio stop failed:',id,error)}}
  }
 }
 function clearPanels(except){
  for(const id of panels){
   if(id===except)continue;
   const panel=$(id);
   if(panel){panel.classList.remove('active');panel.setAttribute('aria-hidden','true')}
  }
  for(const cls of bodyClasses)document.body.classList.remove(cls);
 }
 function showPanel(id){
  const panel=$(id);
  if(!panel)return;
  panel.classList.add('active');
  panel.setAttribute('aria-hidden','false');
 }
 for(const [name,target] of Object.entries(routes)){
  const original=window[name];
  if(typeof original!=='function'||original.__akLifecycleWrapped)continue;
  const wrapped=function(){
   cancelPendingCameraStarts();
   stopAllStudios();
   clearPanels(target);
   setHome(false);
   const result=original.apply(this,arguments);
   // Re-assert visibility after legacy engine functions have run.
   setHome(false);
   clearPanels(target);
   showPanel(target);
   return result;
  };
  wrapped.__akLifecycleWrapped=true;
  window[name]=wrapped;
 }
 const backButtons=['back','cameraBack','arBack','airBack','hfBack','rsBack','pmBack','crowBack','eyeBack'];
 for(const id of backButtons){
  const button=$(id);
  if(!button)continue;
  button.addEventListener('click',()=>{
   cancelPendingCameraStarts();
   stopAllStudios();
   clearPanels(null);
   setHome(true);
   window.scrollTo({top:0,behavior:'instant'});
  },{capture:true});
 }
 // Returning to the Studio item in the sidebar should reveal the gallery.
 const studioNav=document.querySelector('#akSidebar [data-side="studio"]');
 if(studioNav)studioNav.addEventListener('click',()=>{
  cancelPendingCameraStarts();
  stopAllStudios();clearPanels(null);setHome(true);
 },{capture:true});
 window.AKVERSE_STUDIO_LIFECYCLE={
  open(name){if(typeof window[name]==='function')window[name]()},
  close(){cancelPendingCameraStarts();stopAllStudios();clearPanels(null);setHome(true)}
 };
})();