/* AKVERSE ASCII STUDIO · shared studio navigation
 * Keep studio panels mutually exclusive and release cameras when switching.
 */
(()=>{'use strict';
 if(window.__akStudioNavigationReady)return;
 window.__akStudioNavigationReady=true;
 const studios=['studio','liveCameraStudio','arCreativeStudio','airDrawStudio','handFrameStudio','rasenganStudio','particleMorphStudio'];
 const stopButtons=['cameraStop','arStop','airStop','hfStop','rsStop','pmStop'];
 const bodyClasses=['ar-studio-open','air-draw-open','hand-frame-open','rasengan-open','particle-morph-open','live-camera-open','camera-studio-open'];
 function stopCameras(){
  for(const id of stopButtons){const button=document.getElementById(id);if(button)button.click()}
 }
 function clearOtherStudios(keep){
  for(const id of studios){if(id===keep)continue;const panel=document.getElementById(id);if(panel)panel.classList.remove('active')}
  const keepClass=({liveCameraStudio:'live-camera-open',arCreativeStudio:'ar-studio-open',airDrawStudio:'air-draw-open',handFrameStudio:'hand-frame-open',rasenganStudio:'rasengan-open',particleMorphStudio:'particle-morph-open'})[keep];
  for(const name of bodyClasses){if(name!==keepClass)document.body.classList.remove(name)}
 }
 function prepare(target){
  stopCameras();
  clearOtherStudios(target);
 }
 const routes={
  openAKStudio:'studio',
  openAKLiveCamera:'liveCameraStudio',
  openAKARStudio:'arCreativeStudio',
  openAKAirDraw:'airDrawStudio',
  openAKHandFrame:'handFrameStudio',
  openAKRasengan:'rasenganStudio',
  openAKParticleMorph:'particleMorphStudio'
 };
 for(const [name,target] of Object.entries(routes)){
  const original=window[name];
  if(typeof original!=='function'||original.__akNavigationWrapped)continue;
  const wrapped=function(){
   prepare(target);
   const result=original.apply(this,arguments);
   clearOtherStudios(target);
   return result;
  };
  wrapped.__akNavigationWrapped=true;
  window[name]=wrapped;
 }
 // Sidebar destinations (Studio, Code, Settings, About) also close camera studios.
 document.querySelectorAll('#akSidebar button[data-side]').forEach(button=>{
  button.addEventListener('click',()=>{stopCameras();clearOtherStudios('studio')});
 });
 for(const id of ['backToStudio','aboutBack']){
  document.getElementById(id)?.addEventListener('click',()=>{stopCameras();clearOtherStudios('studio')});
 }
})();