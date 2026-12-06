/* AKVERSE ASCII STUDIO · AR CREATIVE STUDIO
 * Three.js solar system + MediaPipe Hands / Face Mesh.
 * Camera processing stays in the browser. Camera starts only after user consent.
 */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const root=$('arCreativeStudio');
 if(!root||root.dataset.engineReady==='true')return;
 root.dataset.engineReady='true';
 const video=$('arVideo'),stage=$('arStage'),renderCanvas=$('arRender'),handCanvas=$('arHands');
 const handCtx=handCanvas.getContext('2d');
 const status=$('arStatus'),start=$('arStart'),stop=$('arStop'),faceToggle=$('arFaceToggle');
 const infoName=$('arPlanetName'),infoType=$('arPlanetType'),infoFacts=$('arPlanetFacts'),hint=$('arGestureHint');
 const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
 const HANDS_URL='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js';
 const FACE_URL='https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/face_mesh.js';
 const HANDS_CDN='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/';
 const FACE_CDN='https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/';
 const planets=[
  {name:'Mercury',type:'Terrestrial planet',radius:'2,439.7 km',mass:'3.301 × 10²³ kg',gravity:'3.7 m/s²',day:'58.6 Earth days',color:'#9b9289',size:.43,texture:'rock'},
  {name:'Venus',type:'Terrestrial planet',radius:'6,051.8 km',mass:'4.867 × 10²⁴ kg',gravity:'8.87 m/s²',day:'243 Earth days',color:'#d9a66e',size:.67,texture:'cloud'},
  {name:'Earth',type:'Terrestrial planet',radius:'6,371 km',mass:'5.972 × 10²⁴ kg',gravity:'9.81 m/s²',day:'23.9 hours',color:'#4d9be8',size:.72,texture:'earth'},
  {name:'Mars',type:'Terrestrial planet',radius:'3,389.5 km',mass:'6.417 × 10²³ kg',gravity:'3.71 m/s²',day:'24.6 hours',color:'#c76b4d',size:.55,texture:'mars'},
  {name:'Jupiter',type:'Gas giant',radius:'69,911 km',mass:'1.898 × 10²⁷ kg',gravity:'24.79 m/s²',day:'9.9 hours',color:'#d8ad82',size:1.25,texture:'jupiter'},
  {name:'Saturn',type:'Gas giant',radius:'58,232 km',mass:'5.683 × 10²⁶ kg',gravity:'10.44 m/s²',day:'10.7 hours',color:'#d9c18d',size:1.08,texture:'saturn'},
  {name:'Uranus',type:'Ice giant',radius:'25,362 km',mass:'8.681 × 10²⁵ kg',gravity:'8.69 m/s²',day:'17.2 hours',color:'#85d5d5',size:.88,texture:'uranus'},
  {name:'Neptune',type:'Ice giant',radius:'24,622 km',mass:'1.024 × 10²⁶ kg',gravity:'11.15 m/s²',day:'16.1 hours',color:'#4779dc',size:.86,texture:'neptune'}
 ];
 let stream=null,handTracker=null,faceTracker=null,renderer=null,scene=null,camera=null,solarSystem=null,raf=0,lastDetect=0,detectBusy=false,active=false,faceEnabled=false,selected=0,held=null,lastPinch=false,lastPoint=null,lastSwipe=0,handResults=null,faceResults=null,lastOpenCenter=null,lastTwoHandDistance=null,rotationVelocity={x:0,y:0},filteredGesturePoint=null,pinchActive=false;
 const objects=[],basePositions=[],orbitData=[];let raycaster=null,grabPlane=null,grabOffset=null,grabPoint=null;
 const loaderCache={};
 function loadScript(url){if(loaderCache[url])return loaderCache[url];loaderCache[url]=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=url;script.async=true;script.onload=resolve;script.onerror=()=>reject(new Error('Could not load '+url));document.head.appendChild(script)});return loaderCache[url]}
 function setStatus(message){status.textContent=message}
 function textureFor(kind,base){
  const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#171c25');g.addColorStop(.5,base);g.addColorStop(1,'#080b12');x.fillStyle=g;x.fillRect(0,0,512,256);
  for(let i=0;i<95;i++){const y=Math.random()*256,h=1+Math.random()*14;x.globalAlpha=.04+Math.random()*.17;x.fillStyle=i%2?'#ffffff':'#05070c';x.fillRect(0,y,512,h)}
  if(kind==='earth'){x.globalAlpha=.85;x.fillStyle='#69a96a';for(let i=0;i<24;i++){x.beginPath();x.ellipse(Math.random()*512,Math.random()*256,8+Math.random()*45,4+Math.random()*22,Math.random()*3,0,Math.PI*2);x.fill()}}
  if(kind==='jupiter'||kind==='saturn'){for(let i=0;i<18;i++){x.globalAlpha=.13+Math.random()*.22;x.fillStyle=i%2?'#f6d8a9':'#6b4739';x.fillRect(0,i*15,512,5+Math.random()*8)}}
  if(kind==='mars'||kind==='rock'){for(let i=0;i<70;i++){x.globalAlpha=.08+Math.random()*.22;x.fillStyle='#211b19';x.beginPath();x.arc(Math.random()*512,Math.random()*256,1+Math.random()*7,0,Math.PI*2);x.fill()}}
  x.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
 }
 function addStars(){const geo=new THREE.BufferGeometry(),arr=[];for(let i=0;i<900;i++){arr.push((Math.random()-.5)*28,(Math.random()-.5)*16,-4-Math.random()*12)}geo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));scene.add(new THREE.Points(geo,new THREE.PointsMaterial({color:0xb7d6e8,size:.025,transparent:true,opacity:.8})))}
 function initScene(){
  if(renderer)return;
  raycaster=new THREE.Raycaster();grabPlane=new THREE.Plane();grabOffset=new THREE.Vector3();grabPoint=new THREE.Vector3();
  renderer=new THREE.WebGLRenderer({canvas:renderCanvas,alpha:true,antialias:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.setSize(stage.clientWidth,stage.clientHeight,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
  scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(42,stage.clientWidth/stage.clientHeight,.1,100);camera.position.set(0,0,14);solarSystem=new THREE.Group();scene.add(solarSystem);
  scene.add(new THREE.HemisphereLight(0xc9e3ff,0x17111d,.72));const key=new THREE.DirectionalLight(0xffedcf,2.15);key.position.set(-7,5,9);scene.add(key);addStars();const sun=new THREE.Mesh(new THREE.SphereGeometry(1.05,48,32),new THREE.MeshBasicMaterial({color:0xffc56a}));sun.position.set(0,0,.1);solarSystem.add(sun);const sunGlow=new THREE.Mesh(new THREE.SphereGeometry(1.32,32,20),new THREE.MeshBasicMaterial({color:0xffa13b,transparent:true,opacity:.12,side:THREE.BackSide}));sun.add(sunGlow);const sunLight=new THREE.PointLight(0xffc16b,42,30);sunLight.position.set(0,0,1);solarSystem.add(sunLight);for(let r=0;r<8;r++){const pts=[],a=1.9+r*.62,b=a*.58,tilt=(r%2?1:-1)*(.035+r*.018),node=(r%3-1)*.11;for(let j=0;j<=200;j++){const t=j/200*Math.PI*2,x=Math.cos(t)*a,y=Math.sin(t)*b;pts.push(new THREE.Vector3(x*Math.cos(node)-y*Math.sin(node),y*Math.cos(tilt),x*Math.sin(node)+y*Math.sin(tilt)))}const orbit=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x6f9db7,transparent:true,opacity:.2}));solarSystem.add(orbit)}
  planets.forEach((p,i)=>{const material=new THREE.MeshStandardMaterial({map:textureFor(p.texture,p.color),roughness:.82,metalness:.02});const mesh=new THREE.Mesh(new THREE.SphereGeometry(p.size,48,32),material);mesh.castShadow=true;mesh.receiveShadow=true;const orbitRadius=1.9+i*.62, eccentricity=1-(i*.012), angle=i/planets.length*Math.PI*2;mesh.userData.planetIndex=i;mesh.userData.orbitIndex=i;mesh.userData.axialSpeed=[.0011,.00035,.0024,.0021,.0042,.0038,.0028,.0026][i];mesh.rotation.z=[.03,2.64,.41,.44,.05,.47,1.71,.49][i];mesh.position.set(Math.cos(angle)*orbitRadius,Math.sin(angle)*orbitRadius*.58,0);solarSystem.add(mesh);objects.push(mesh);orbitData.push({a:orbitRadius,b:orbitRadius*.58,eccentricity,angle,speed:.0038/(1+i*.34),inclination:(i%2?1:-1)*(.035+i*.018),node:(i%3-1)*.11});basePositions[i]=mesh.position.clone();
   const glow=new THREE.Mesh(new THREE.SphereGeometry(p.size*1.12,24,16),new THREE.MeshBasicMaterial({color:p.color,transparent:true,opacity:.08,side:THREE.BackSide}));mesh.add(glow);
   if(p.name==='Saturn'){const rings=new THREE.Group();rings.rotation.set(1.18,0,.16);[{inner:1.22,outer:1.48,color:0x8f8067,opacity:.48},{inner:1.5,outer:1.78,color:0xe2d1a8,opacity:.76},{inner:1.8,outer:2.08,color:0xb5a17b,opacity:.58}].forEach(band=>{const ring=new THREE.Mesh(new THREE.RingGeometry(band.inner,band.outer,96),new THREE.MeshStandardMaterial({color:band.color,roughness:.9,metalness:.05,side:THREE.DoubleSide,transparent:true,opacity:band.opacity}));rings.add(ring)});mesh.add(rings);mesh.userData.rings=rings}
  });
  const resize=()=>{if(!renderer)return;const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();handCanvas.width=Math.round(w*(devicePixelRatio||1));handCanvas.height=Math.round(h*(devicePixelRatio||1));handCtx.setTransform(handCanvas.width,0,0,handCanvas.height,0,0)};
  new ResizeObserver(resize).observe(stage);resize();showPlanet(0);
 }
 function showPlanet(i){selected=(i+planets.length)%planets.length;const p=planets[selected];infoName.textContent=p.name.toUpperCase();infoType.textContent=p.type.toUpperCase();infoFacts.innerHTML=[['MEAN RADIUS',p.radius],['MASS',p.mass],['SURFACE GRAVITY',p.gravity],['DAY LENGTH',p.day]].map(([k,v])=>'<div class="ar-fact"><span>'+k+'</span><b>'+v+'</b></div>').join('');objects.forEach((o,n)=>{o.scale.setScalar(n===selected?1.12:1);o.material.emissive=new THREE.Color(n===selected?0x183d4b:0x000000);o.material.emissiveIntensity=n===selected?.22:0});hint.textContent='PINCH '+p.name.toUpperCase()+' TO GRAB · MOVE TO EXPLORE'}
 function point3d(x,y){const w=stage.clientWidth,h=stage.clientHeight;return new THREE.Vector3((x-.5)*w/h*14,(.5-y)*14,0)}
 function setRay(x,y){raycaster.setFromCamera(new THREE.Vector2(x*2-1,1-y*2),camera)}
 function nearestPlanet(x,y){setRay(x,y);const hits=raycaster.intersectObjects(objects,false);return hits.length?hits[0].object.userData.planetIndex:null}
 function moveGrabbedPlanet(x,y){if(held===null)return;setRay(x,y);if(raycaster.ray.intersectPlane(grabPlane,grabPoint)){const worldPoint=grabPoint.clone().add(grabOffset);solarSystem.worldToLocal(worldPoint);objects[held].position.copy(worldPoint)}}
 function drawHands(results){handCtx.clearRect(0,0,1,1);if(!results||!results.multiHandLandmarks)return;const links=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];handCtx.lineWidth=.0035;handCtx.strokeStyle='rgba(110,255,178,.9)';handCtx.fillStyle='#d8ffe8';results.multiHandLandmarks.forEach(points=>{links.forEach(([a,b])=>{handCtx.beginPath();handCtx.moveTo(1-points[a].x,points[a].y);handCtx.lineTo(1-points[b].x,points[b].y);handCtx.stroke()});points.forEach(p=>{handCtx.beginPath();handCtx.arc(1-p.x,p.y,.006,0,Math.PI*2);handCtx.fill()})})}
 function isOpenPalm(points){return [8,12,16,20].every((tip,i)=>points[tip].y<points[[6,10,14,18][i]].y-.015)}
 function handleHands(results){
  handResults=results;drawHands(results);const hands=results.multiHandLandmarks||[];
  if(!hands.length){if(held!==null){held=null;lastPinch=false;setStatus('PLANET RELEASED · SHOW YOUR HAND TO CONTINUE')}lastPoint=null;lastOpenCenter=null;lastTwoHandDistance=null;return}
  const h=hands[0],thumb=h[4],index=h[8],mid={x:(thumb.x+index.x)/2,y:(thumb.y+index.y)/2},pinchDistance=Math.hypot(thumb.x-index.x,thumb.y-index.y);pinchActive=pinchActive?pinchDistance<.085:pinchDistance<.055;const pinch=pinchActive;
  const raw={x:1-mid.x,y:mid.y};if(!filteredGesturePoint)filteredGesturePoint={...raw};else{filteredGesturePoint.x+=(raw.x-filteredGesturePoint.x)*.42;filteredGesturePoint.y+=(raw.y-filteredGesturePoint.y)*.42}const mapped=filteredGesturePoint,tip={x:1-index.x,y:index.y},now=performance.now();
  const open=isOpenPalm(h)&&!pinch;
  if(pinch){
   lastOpenCenter=null;lastTwoHandDistance=null;
   if(!lastPinch){const hit=nearestPlanet(mapped.x,mapped.y);if(hit!==null){held=hit;showPlanet(hit);const obj=objects[hit],normal=new THREE.Vector3();camera.getWorldDirection(normal);const worldPosition=obj.getWorldPosition(new THREE.Vector3());grabPlane.setFromNormalAndCoplanarPoint(normal,worldPosition);setRay(mapped.x,mapped.y);if(raycaster.ray.intersectPlane(grabPlane,grabPoint))grabOffset.copy(worldPosition).sub(grabPoint);else grabOffset.set(0,0,0);setStatus('GRABBED '+planets[hit].name.toUpperCase()+' · MOVE YOUR HAND');}}
   if(held!==null){const obj=objects[held];moveGrabbedPlanet(mapped.x,mapped.y);if(lastPoint){obj.rotation.y+=(mapped.x-lastPoint.x)*7;obj.rotation.x+=(mapped.y-lastPoint.y)*7}}if(hands.length>1&&held!==null){const a=hands[0][8],b=hands[1][8],distance=Math.hypot(a.x-b.x);objects[held].scale.setScalar(THREE.MathUtils.clamp(.75+distance*2.8,.7,1.65))}
  }else if(open&&held===null){
   const center=hands.length>1?{x:1-(hands[0][0].x+hands[1][0].x)/2,y:(hands[0][0].y+hands[1][0].y)/2}:{x:1-h[0].x,y:h[0].y};
   if(lastOpenCenter){const dx=center.x-lastOpenCenter.x,dy=center.y-lastOpenCenter.y;rotationVelocity.y=THREE.MathUtils.clamp(dx*3.8,-.09,.09);rotationVelocity.x=THREE.MathUtils.clamp(dy*3.2,-.075,.075);solarSystem.rotation.y+=rotationVelocity.y;solarSystem.rotation.x=THREE.MathUtils.clamp(solarSystem.rotation.x+rotationVelocity.x,-1.05,1.05)}
   lastOpenCenter=center;
   if(hands.length>1){const a=hands[0][9],b=hands[1][9],distance=Math.hypot(a.x-b.x);if(lastTwoHandDistance!==null){const factor=distance/Math.max(.01,lastTwoHandDistance);solarSystem.scale.multiplyScalar(THREE.MathUtils.clamp(factor,.94,1.06));const scale=THREE.MathUtils.clamp(solarSystem.scale.x,.72,1.65);solarSystem.scale.setScalar(scale)}lastTwoHandDistance=distance;setStatus('TWO-HAND CONTROL · ROTATE & RESIZE SYSTEM')}
   else setStatus('OPEN PALM · ROTATE SOLAR SYSTEM');
  }else{lastOpenCenter=null;lastTwoHandDistance=null;if(!pinch&&lastPinch&&held!==null){const released=held,d=orbitData[released],o=objects[released];d.angle=Math.atan2(o.position.y/Math.max(.001,d.b),o.position.x/Math.max(.001,d.a));setStatus('RELEASED '+planets[released].name.toUpperCase());held=null;if(grabOffset)grabOffset.set(0,0,0)}}
  if(!pinch&&!open&&lastPoint&&Math.abs(tip.x-lastPoint.x)>.16&&now-lastSwipe>750){showPlanet(selected+(tip.x<lastPoint.x?1:-1));lastSwipe=now;setStatus('SWIPED TO '+planets[selected].name.toUpperCase())}
  lastPinch=pinch;lastPoint=tip;
 }
 function handleFace(results){faceResults=results;const faces=results.multiFaceLandmarks||[];const mask=objects[4];if(!mask)return;if(faceEnabled&&faces.length){const f=faces[0],nose=f[1],left=f[234],right=f[454],center=point3d(1-nose.x,nose.y);mask.position.set(center.x,center.y,1.1);const width=Math.hypot(right.x-left.x,right.y-left.y);const scale=THREE.MathUtils.clamp(width*10,.55,1.9);mask.scale.setScalar(scale);mask.visible=true;mask.position.z=2.1;hint.textContent='FACE TRACKING ACTIVE · YOU ARE JUPITER'}else{mask.visible=false;mask.position.copy(basePositions[4]);mask.scale.setScalar(1)}}
 async function setupTrackers(){
  await loadScript(HANDS_URL);handTracker=new Hands({locateFile:file=>HANDS_CDN+file});handTracker.setOptions({maxNumHands:2,modelComplexity:0,minDetectionConfidence:.65,minTrackingConfidence:.62});handTracker.onResults(handleHands);
  if(faceEnabled){await loadScript(FACE_URL);faceTracker=new FaceMesh({locateFile:file=>FACE_CDN+file});faceTracker.setOptions({maxNumFaces:1,refineLandmarks:true,minDetectionConfidence:.6,minTrackingConfidence:.55});faceTracker.onResults(handleFace)}
 }
 async function startCamera(){
  if(active)return;start.disabled=true;setStatus('LOADING 3D ENGINE & CAMERA TRACKING…');
  try{
   if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('Camera access requires HTTPS and a supported browser');
   await loadScript(THREE_URL);initScene();await setupTrackers();
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});video.srcObject=stream;await video.play();active=true;stage.classList.add('ar-running');stop.disabled=false;start.disabled=true;setStatus('CAMERA ACTIVE · SHOW YOUR HANDS');loop();
  }catch(error){start.disabled=false;stop.disabled=true;setStatus('START FAILED · '+error.message);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;if(handTracker){handTracker.close();handTracker=null}if(faceTracker){faceTracker.close();faceTracker=null}}
 }
 async function loop(now=0){
  if(!active)return;raf=requestAnimationFrame(loop);
  if(renderer){if(!lastOpenCenter){solarSystem.rotation.x+=rotationVelocity.x;solarSystem.rotation.y+=rotationVelocity.y;rotationVelocity.x*=.94;rotationVelocity.y*=.94}objects.forEach((o,i)=>{const d=orbitData[i];if(i!==held){d.angle+=d.speed;const t=d.angle,x=Math.cos(t)*d.a*d.eccentricity,y=Math.sin(t)*d.b;const nx=x*Math.cos(d.node),nz=x*Math.sin(d.node);o.position.set(nx,y*Math.cos(d.inclination)-nz*Math.sin(d.inclination),y*Math.sin(d.inclination)+nz*Math.cos(d.inclination));o.rotation.y+=o.userData.axialSpeed;o.userData.rings&&(o.userData.rings.rotation.y+=.00022);}});renderer.render(scene,camera)}
  if(video.readyState>=2&&now-lastDetect>85&&!detectBusy){lastDetect=now;detectBusy=true;try{await handTracker.send({image:video});if(faceEnabled&&faceTracker)await faceTracker.send({image:video})}catch(e){setStatus('TRACKING ISSUE · '+e.message)}finally{detectBusy=false}}
 }
 function stopCamera(){
  active=false;if(raf)cancelAnimationFrame(raf);raf=0;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;
  if(handTracker){handTracker.close();handTracker=null}if(faceTracker){faceTracker.close();faceTracker=null}
  if(stage)stage.classList.remove('ar-running');if(grabOffset)grabOffset.set(0,0,0);handCtx.clearRect(0,0,1,1);held=null;lastPinch=false;pinchActive=false;filteredGesturePoint=null;lastPoint=null;lastOpenCenter=null;lastTwoHandDistance=null;rotationVelocity={x:0,y:0};start.disabled=false;stop.disabled=true;setStatus('CAMERA STOPPED · YOUR CAMERA IS OFF');
 }
 function leave(){stopCamera();root.classList.remove('active');$('home').style.setProperty('display','block','important');$('studio').classList.remove('active');$('liveCameraStudio').classList.remove('active');document.body.classList.remove('ar-studio-open')}
 window.openAKARStudio=()=>{stopCamera();$('home').style.setProperty('display','none','important');$('studio').classList.remove('active');$('liveCameraStudio').classList.remove('active');root.classList.add('active');document.body.classList.add('ar-studio-open');showPlanet(selected);setStatus('READY · START CAMERA TO ENTER AR');};
 start.addEventListener('click',startCamera);stop.addEventListener('click',stopCamera);
 $('arBack').addEventListener('click',leave);
 $('arPrevious').addEventListener('click',()=>showPlanet(selected-1));$('arNext').addEventListener('click',()=>showPlanet(selected+1));
 faceToggle.addEventListener('change',async()=>{faceEnabled=faceToggle.checked;if(active){if(faceTracker){faceTracker.close();faceTracker=null}if(faceEnabled){try{await loadScript(FACE_URL);faceTracker=new FaceMesh({locateFile:file=>FACE_CDN+file});faceTracker.setOptions({maxNumFaces:1,refineLandmarks:true,minDetectionConfidence:.6,minTrackingConfidence:.55});faceTracker.onResults(handleFace)}catch(e){faceEnabled=false;faceToggle.checked=false;setStatus('FACE TRACKING UNAVAILABLE · '+e.message)}}else{objects[4].visible=true;objects[4].position.copy(basePositions[4]);objects[4].scale.setScalar(1);showPlanet(selected)}}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stopCamera()});
 window.addEventListener('pagehide',stopCamera);
 window.addEventListener('beforeunload',stopCamera);
})();