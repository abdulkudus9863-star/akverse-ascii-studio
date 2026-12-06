/* AKVERSE ASCII STUDIO — central, exclusive studio lifecycle.
   Keep this loaded after every studio engine. */
(()=>{'use strict';
 if(window.__akExclusiveStudioRouterV2)return;
 window.__akExclusiveStudioRouterV2=true;
 const $=id=>document.getElementById(id);
 const panels=['studio','liveCameraStudio','arCreativeStudio','airDrawStudio','handFrameStudio','rasenganStudio','particleMorphStudio'];
 const stopButtons=['cameraStop','arStop','airStop','hfStop','rsStop','pmStop'];
 const bodyClasses=['ar-studio-open','air-draw-open','hand-frame-open','rasengan-open','particle-morph-open','live-camera-open','camera-studio-open'];
 const routes={
  openAKStudio:'studio',
  openAKLiveCamera:'liveCameraStudio',
  openAKARStudio:'arCreativeStudio',
  openAKAirDraw:'airDrawStudio',
  openAKHandFrame:'handFrameStudio',
  openAKRasengan:'rasenganStudio',
  openAKParticleMorph:'particleMorphStudio'
 };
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
 const backButtons=['back','cameraBack','arBack','airBack','hfBack','rsBack','pmBack'];
 for(const id of backButtons){
  const button=$(id);
  if(!button)continue;
  button.addEventListener('click',()=>{
   stopAllStudios();
   clearPanels(null);
   setHome(true);
   window.scrollTo({top:0,behavior:'instant'});
  },{capture:true});
 }
 // Returning to the Studio item in the sidebar should reveal the gallery.
 const studioNav=document.querySelector('#akSidebar [data-side="studio"]');
 if(studioNav)studioNav.addEventListener('click',()=>{
  stopAllStudios();clearPanels(null);setHome(true);
 },{capture:true});
 window.AKVERSE_STUDIO_LIFECYCLE={open(name){if(typeof window[name]==='function')window[name]()},close(){stopAllStudios();clearPanels(null);setHome(true)}};
})();