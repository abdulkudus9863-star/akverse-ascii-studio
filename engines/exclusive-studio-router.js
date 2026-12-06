/* AKVERSE ASCII STUDIO — exclusive studio router.
   Every studio opener must leave exactly one studio panel visible.
   Camera tracks are stopped before a different studio is opened.
*/
(()=>{'use strict';
 if(window.__akExclusiveStudioRouter)return;
 window.__akExclusiveStudioRouter=true;
 const panels=['studio','liveCameraStudio','arCreativeStudio','airDrawStudio','handFrameStudio','rasenganStudio','particleMorphStudio'];
 const stopIds=['cameraStop','arStop','airStop','hfStop','rsStop','pmStop'];
 const bodyClasses=['ar-studio-open','air-draw-open','hand-frame-open','rasengan-open','particle-morph-open','live-camera-open','camera-studio-open'];
 const home=()=>document.getElementById('home');
 function stopAll(){
  for(const id of stopIds){const b=document.getElementById(id);if(b&&!b.disabled){try{b.click()}catch(_){}}}
 }
 function hideAll(except){
  for(const id of panels){if(id===except)continue;const el=document.getElementById(id);if(el){el.classList.remove('active');el.setAttribute('aria-hidden','true')}}
  for(const c of bodyClasses)document.body.classList.remove(c);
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
  if(typeof original!=='function'||original.__exclusiveRouter)continue;
  const wrapped=function(){
   stopAll();
   hideAll(target);
   const h=home();if(h)h.style.display='none';
   const result=original.apply(this,arguments);
   hideAll(target);
   const panel=document.getElementById(target);
   if(panel){panel.classList.add('active');panel.setAttribute('aria-hidden','false')}
   return result;
  };
  wrapped.__exclusiveRouter=true;
  window[name]=wrapped;
 }
 // Sidebar navigation away from Studio must never leave a camera panel behind.
 document.querySelectorAll('#akSidebar button[data-side]').forEach(button=>{
  button.addEventListener('click',()=>{stopAll();hideAll('studio');if(button.dataset.side==='studio'){const h=home();if(h)h.style.setProperty('display','block','important')}},{capture:true});
 });
 // All Back-to-studios controls clean up every panel and camera, not just their own.
 for(const id of ['cameraBack','arBack','airBack','hfBack','rsBack','pmBack']){
  const b=document.getElementById(id);
  if(b)b.addEventListener('click',()=>{stopAll();hideAll(null);const h=home();if(h)h.style.setProperty('display','block','important')},{capture:true});
 }
})();