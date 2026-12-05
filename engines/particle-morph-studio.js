/* AKVERSE PARTICLE MORPH STUDIO
 * Three.js GPU point cloud + MediaPipe Hands. Camera starts only on tap.
 * All camera frames and hand landmarks stay in this browser.
 */
(()=>{'use strict';
 const $=id=>document.getElementById(id),root=$('particleMorphStudio');
 if(!root||root.dataset.ready==='1')return;root.dataset.ready='1';
 const stage=$('pmStage'),video=$('pmVideo'),canvas=$('pmCanvas'),status=$('pmStatus');
 const startBtn=$('pmStart'),stopBtn=$('pmStop'),shapeSelect=$('pmShape'),autoToggle=$('pmAuto');
 const density=$('pmDensity'),densityOut=$('pmDensityOut'),flow=$('pmFlow'),flowOut=$('pmFlowOut'),size=$('pmSize'),sizeOut=$('pmSizeOut');
 const shapes=['lilies','dragon','butterfly','tree'],labels={lilies:'PINK LILIES',dragon:'RED DRAGON',butterfly:'BLUE BUTTERFLY',tree:'LIVING TREE'};
 const palettes={lilies:[[1,.27,.63],[1,.66,.84],[1,.9,.97],[.24,.8,.57]],dragon:[[1,.13,.16],[.9,.28,.13],[1,.57,.22],[.62,.07,.13]],butterfly:[[.1,.56,1],[.25,.83,1],[.55,.38,1],[.08,.18,.65]],tree:[[.16,.72,.38],[.35,.9,.4],[.1,.48,.27],[.48,.29,.14]]};
 let THREE=null,renderer=null,scene=null,camera=null,points=null,material=null,geometry=null,handTracker=null,stream=null,active=false,busy=false,raf=0,lastDetect=0,lastAuto=0,lastSwipe=0,lastHand=0,handForce=0,handMode=0,scatterPulse=0,lastFist=false,cloudScale=1,handPos=new Float32Array([0,0,0]),handsSeen=0,pointCount=0,currentShape=0,morphing=null,autoTimer=0,frameTime=0;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a);
 function say(t){status.textContent=t}
 function loadScript(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.crossOrigin='anonymous';s.onload=resolve;s.onerror=()=>reject(new Error('Could not load '+src));document.head.appendChild(s)})}
 async function loadLibraries(){
  if(!window.THREE)await loadScript('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js');
  if(!window.Hands)await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js');
  THREE=window.THREE;
 }
 function sampleShape(name,n){
  const pos=new Float32Array(n*3),col=new Float32Array(n*3),role=new Float32Array(n),palette=palettes[name];
  const pick=()=>palette[Math.floor(Math.random()*palette.length)];
  const put=(i,x,y,z,c=null,r=0)=>{pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;const k=c||pick();col[i*3]=k[0];col[i*3+1]=k[1];col[i*3+2]=k[2];role[i]=r};
  const line=(a,b,t)=>a+(b-a)*t;
  for(let i=0;i<n;i++){
   let x=0,y=0,z=0,c=null,r=0;
   if(name==='lilies'){
    const part=Math.random();
    if(part<.79){
     const flower=Math.floor(rand(0,3)),a=rand(0,Math.PI*2),rad=Math.sqrt(Math.random()),petal=Math.floor(rand(0,6)),theta=a+petal*Math.PI/3;
     const cx=(flower-1)*.48,cy=.24+(flower===1?.08:0),rr=.10+.36*rad;
     x=cx+Math.cos(theta)*rr*.82+Math.cos(a)*.055*rad;y=cy+Math.sin(theta)*rr*.72+Math.sin(a)*.055*rad;z=Math.sin(theta*2)*.14+rand(-.045,.045);
     if(rad>.79)c=[1,.86,.96];
    }else{
     const flower=Math.floor(rand(0,3)),t=Math.random(),cx=(flower-1)*.48;
     x=cx*.35+Math.sin(t*5+flower)*.11;y=line(-.12,-1.02,t);z=rand(-.06,.06);
     if(Math.random()<.45){x+=Math.sign(cx||1)*.2*Math.sin(t*3);y+=.13}
    }
   }else if(name==='butterfly'){
    const part=Math.random(),side=Math.random()<.5?-1:1;
    if(part<.12){x=rand(-.035,.035);y=rand(-.55,.55);z=rand(-.06,.06)}
    else{
     const upper=Math.random()<.58,u=Math.sqrt(Math.random()),v=rand(-1,1);
     const span=upper?(.14+.78*u):(.08+.48*u),vertical=upper?(.18+.42*(1-u)):(-.08-.34*u);
     x=side*span;y=vertical+v*.11*(1-u*.35);z=.07+Math.sin(u*Math.PI)*.17+rand(-.025,.025);r=2;
     if(u>.82)c=[.76,.88,1];else if(Math.random()<.16)c=[.16,.28,.75];
    }
   }else if(name==='tree'){
    const part=Math.random();
    if(part<.23){const t=Math.random();x=rand(-.075,.075)+Math.sin(t*8)*.035;y=line(-.98,.38,t);z=rand(-.07,.07);c=[.48,.29,.14]}
    else if(part<.34){const side=Math.random()<.5?-1:1,t=rand(.15,1);x=side*(.06+t*.5);y=.0+t*.52;z=rand(-.07,.07);c=[.48,.29,.14]}
    else{const a=rand(0,Math.PI*2),u=Math.cbrt(Math.random()),rad=.69*u,layer=Math.floor(rand(0,3));x=Math.cos(a)*rad*(layer===1?.83:1);z=Math.sin(a)*rad*.68;y=.28+Math.sin(a*3)*.06+rand(-.5,.5)*(1-u*.22);if(Math.random()<.18)c=[.68,.96,.42]}
   }else{
    const part=Math.random();
    if(part<.28){
     const t=rand(-.52,.52);x=t;y=.0+Math.sin(t*2.4)*.12;z=rand(-.075,.075);c=[.86,.12,.14];
    }else if(part<.39){
     const t=Math.random();x=line(.28,.52,t);y=line(.06,.52,t);z=.04+Math.sin(t*Math.PI)*.05;c=[.95,.2,.12];
    }else if(part<.47){
     x=rand(.47,.7);y=rand(.43,.57);z=rand(-.04,.07);c=[1,.31,.16];
    }else if(part<.55){
     const t=Math.random();x=line(.62,.84,t);y=line(.46,.37,t)+rand(-.025,.025);z=.02;c=[1,.43,.2];
    }else if(part<.66){
     const t=Math.random();x=line(-.48,-1.05,t);y=line(-.02,-.3,t)+Math.sin(t*Math.PI)*.08;z=rand(-.04,.04);c=[.85,.1,.13];
    }else if(part<.75){
     const side=Math.random()<.5?-1:1,t=Math.random();x=side*(.2+t*.12);y=line(-.08,-.42,t);z=rand(-.07,.07);c=[.7,.08,.12];
    }else if(part<.92){
     const side=Math.random()<.5?-1:1,u=Math.random(),v=Math.random();
     // Broad triangular membrane wings, with a swept-back outer edge.
     const rootX=side*.02,tipX=side*(.42+.28*u),rootY=.08;
     x=line(rootX,tipX,v);y=line(rootY,.78-.35*u,v)+Math.sin(v*Math.PI)*.10;z=-.08+rand(-.025,.025);r=1;
     if(v<.07||u>.91)c=[1,.42,.22];
    }else{
     const side=Math.random()<.5?-1:1,t=Math.random();x=side*(.12+t*.15);y=line(-.2,-.52,t);z=.02;c=[.92,.2,.12];
    }
   }
   put(i,x,y,z,c,r);
  }
  return {pos,col,role};
 }
 function makeMaterial(){
  return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:{value:0},uMorph:{value:1},uPoint:{value:Number(size.value)},uFlow:{value:Number(flow.value)/100},uHand:{value:new THREE.Vector3(0,0,0)},uForce:{value:0},uMode:{value:0},uScatter:{value:0},uPixelRatio:{value:Math.min(devicePixelRatio||1,1.5)},uFromForm:{value:0},uToForm:{value:0},uScale:{value:1}},
  vertexShader:`attribute vec3 target;attribute vec3 tint;attribute vec3 targetTint;attribute float motionPart;attribute float targetMotionPart;uniform float uTime,uMorph,uPoint,uFlow,uForce,uMode,uScatter,uPixelRatio,uFromForm,uToForm,uScale;uniform vec3 uHand;varying vec3 vColor;varying float vAlpha;
  void main(){vec3 p=mix(position,target,uMorph);float form=mix(uFromForm,uToForm,uMorph);float part=mix(motionPart,targetMotionPart,uMorph);float n=sin(p.x*5.1+uTime*.7)*cos(p.y*4.2-uTime*.55)+sin(p.z*7.0+uTime*.42);p+=vec3(n*.024,n*.029,n*.032)*uFlow;\n  if(form>.5&&form<1.5&&part>.5&&part<1.5){float flap=sin(uTime*5.2)*.22;p.y+=part*flap*(abs(p.x)+.2);p.z+=part*cos(uTime*5.2)*.16;}\n  if(form>1.5&&form<2.5&&part>1.5){float wing=sin(uTime*6.0)*.20;p.x*=1.0+wing;p.z+=cos(uTime*6.0)*.08;}
  p*=uScale;vec3 d=p-uHand;float dist=length(d);float influence=exp(-dist*dist*3.6)*uForce;vec3 dir=normalize(d+vec3(.0001));if(uMode<.5)p+=dir*influence*.52;else if(uMode<1.5)p-=dir*influence*.42;else{vec3 tangent=normalize(vec3(-d.y,d.x,0.0)+vec3(.0001));p+=tangent*influence*.72+dir*influence*.12;}
  float swirl=sin(uTime*2.1+dist*8.0)*influence*.08;p+=vec3(-d.y,d.x,swirl)*swirl;
  p+=normalize(p+vec3(.001))*uScatter*.42*sin(uTime*2.5+position.x*13.0);
  vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(uPoint*uPixelRatio*(1.0+2.0/ max(1.0,-mv.z)),1.0,9.0);vColor=mix(tint,targetTint,uMorph);vAlpha=clamp(1.0+influence*.25,0.0,1.0);}`,
  fragmentShader:`varying vec3 vColor;varying float vAlpha;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);if(d>.5)discard;float glow=exp(-d*10.0);float core=smoothstep(.5,.08,d);gl_FragColor=vec4(vColor*(.72+glow*1.5),core*vAlpha*.92);}`});
 }
 function initScene(){
  scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x03060c,.22);
  camera=new THREE.PerspectiveCamera(43,1,.1,100);camera.position.set(0,0,4.35);
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0x000000,0);
  const box=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.8,2.05,1.45)),new THREE.LineBasicMaterial({color:0x547b9b,transparent:true,opacity:.24}));scene.add(box);
  if(matchMedia('(max-width:760px)').matches&&Number(density.value)>8000){density.value='8000';densityOut.textContent='8,000'}const count=Number(density.value);pointCount=count;
  const initialShape=shapeSelect.value;currentShape=Math.max(0,shapes.indexOf(initialShape));const first=sampleShape(initialShape,count);geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(first.pos.slice(),3));geometry.setAttribute('target',new THREE.BufferAttribute(first.pos.slice(),3));geometry.setAttribute('tint',new THREE.BufferAttribute(first.col.slice(),3));geometry.setAttribute('targetTint',new THREE.BufferAttribute(first.col.slice(),3));geometry.setAttribute('motionPart',new THREE.BufferAttribute(first.role.slice(),1));geometry.setAttribute('targetMotionPart',new THREE.BufferAttribute(first.role.slice(),1));material=makeMaterial();material.uniforms.uFromForm.value=currentShape;material.uniforms.uToForm.value=currentShape;points=new THREE.Points(geometry,material);scene.add(points);
  const ambient=new THREE.PointLight(0x78b9ff,1.4);ambient.position.set(0,1,3);scene.add(ambient);
  resize();
 }
 function resize(){if(!renderer)return;const r=stage.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=Math.max(.1,r.width/Math.max(1,r.height));camera.updateProjectionMatrix()}
 function morphTo(name){
  const index=shapes.indexOf(name);if(index<0||!geometry)return;
  const attr=geometry.getAttribute('position'),target=geometry.getAttribute('target');
  if(morphing){const t=clamp((performance.now()-morphing.start)/morphing.duration,0,1),e=t*t*(3-2*t);for(let i=0;i<attr.array.length;i++)attr.array[i]=attr.array[i]+(target.array[i]-attr.array[i])*e;attr.needsUpdate=true}
  const next=sampleShape(name,pointCount);target.array.set(next.pos);target.needsUpdate=true;geometry.getAttribute('targetTint').array.set(next.col);geometry.getAttribute('targetTint').needsUpdate=true;geometry.getAttribute('targetMotionPart').array.set(next.role);geometry.getAttribute('targetMotionPart').needsUpdate=true;material.uniforms.uFromForm.value=shapes.indexOf(shapes[currentShape]);material.uniforms.uToForm.value=index;
  material.uniforms.uMorph.value=0;morphing={start:performance.now(),duration:2300};currentShape=index;shapeSelect.value=name;say('MORPHING · '+labels[name]);
 }
 function finishMorph(now){if(!morphing)return;const t=clamp((now-morphing.start)/morphing.duration,0,1),e=t*t*(3-2*t);material.uniforms.uMorph.value=e;if(t>=1){geometry.getAttribute('position').array.set(geometry.getAttribute('target').array);geometry.getAttribute('position').needsUpdate=true;geometry.getAttribute('tint').array.set(geometry.getAttribute('targetTint').array);geometry.getAttribute('tint').needsUpdate=true;geometry.getAttribute('motionPart').array.set(geometry.getAttribute('targetMotionPart').array);geometry.getAttribute('motionPart').needsUpdate=true;material.uniforms.uFromForm.value=currentShape;material.uniforms.uToForm.value=currentShape;material.uniforms.uMorph.value=1;morphing=null;say('FORMED · '+labels[shapes[currentShape]])}}
 function onHandResults(res){
  const lm=res.multiHandLandmarks||[];handsSeen=lm.length;
  if(!lm.length){handForce*=.82;handMode=0;lastFist=false;cloudScale+=(1-cloudScale)*.12;if(performance.now()-lastHand>900)say('SHOW YOUR HAND INSIDE THE BOX');return}
  const hand=lm[0],palm=hand[9],thumb=hand[4],index=hand[8],wrist=hand[0],pinch=Math.hypot(thumb.x-index.x,thumb.y-index.y)<.065;
  const open=[8,12,16,20].every(i=>Math.hypot(hand[i].x-wrist.x,hand[i].y-wrist.y)>.19);
  const fist=[8,12,16,20].every(i=>Math.hypot(hand[i].x-wrist.x,hand[i].y-wrist.y)<.16);
  let cx=palm.x,cy=palm.y;if(handsSeen>1){cx=(palm.x+lm[1][9].x)*.5;cy=(palm.y+lm[1][9].y)*.5}
  const nx=(.5-cx)*2.35,ny=(.5-cy)*1.7;
  handPos[0]=clamp(nx,-1.3,1.3);handPos[1]=clamp(ny,-1,1);handPos[2]=0;
  handMode=handsSeen>1?2:(pinch?1:0);handForce+=(1-handForce)*.34;if(fist&&!lastFist)scatterPulse=1;lastFist=fist;
  const now=performance.now(),vx=hand.x-(onHandResults.prevX??hand.x);onHandResults.prevX=hand.x;
  if(Math.abs(vx)>.105&&now-lastSwipe>1450){lastSwipe=now;morphTo(shapes[(currentShape+1)%shapes.length]);}
  if(handsSeen>1)say('DUAL HANDS · VORTEX FIELD');else if(open)say('OPEN PALM · PUSH PARTICLES');else if(pinch)say('PINCH · PULL PARTICLES');else if(fist)say('FIST · PARTICLE BURST');else say('HAND FIELD · MOVE TO INTERACT');
  if(handsSeen>1){const second=lm[1][9],span=Math.hypot(second.x-palm.x,second.y-palm.y);cloudScale=clamp(.78+span*1.35,.9,1.38)}else cloudScale+=(1-cloudScale)*.12;
  material.uniforms.uMode.value=handMode;lastHand=now;
 }
 async function initHands(){
  handTracker=new window.Hands({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/'+f});
  handTracker.setOptions({maxNumHands:2,modelComplexity:0,minDetectionConfidence:.55,minTrackingConfidence:.5});handTracker.onResults(onHandResults);
 }
 function draw(now){
  if(!renderer)return;const t=now*.001;material.uniforms.uTime.value=t;material.uniforms.uHand.value.set(handPos[0],handPos[1],handPos[2]);material.uniforms.uForce.value=handForce;scatterPulse*=.94;material.uniforms.uScatter.value=scatterPulse;material.uniforms.uScale.value=cloudScale;material.uniforms.uFlow.value=Number(flow.value)/100;material.uniforms.uPoint.value=Number(size.value);finishMorph(now);
  if(active&&autoToggle.checked&&!morphing&&now-lastAuto>Number(autoTimer||9000)){lastAuto=now;morphTo(shapes[(currentShape+1)%shapes.length])}
  renderer.render(scene,camera);
 }
 async function loop(now=0){if(!active)return;raf=requestAnimationFrame(loop);if(video.readyState>=2&&now-lastDetect>34&&!busy){lastDetect=now;busy=true;try{await handTracker.send({image:video})}catch(e){say('HAND TRACKING ERROR · '+e.message)}finally{busy=false}}draw(now)}
 async function startCamera(){
  if(active)return;startBtn.disabled=true;say('LOADING 3D ENGINE + HAND TRACKING…');
  try{await loadLibraries();if(!renderer)initScene();await initHands();if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera requires HTTPS and a supported browser');
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}},audio:false});video.srcObject=stream;await video.play();active=true;stage.classList.add('running');stopBtn.disabled=false;lastAuto=performance.now();say('CAMERA ACTIVE · SHOW YOUR HAND');loop()
  }catch(e){say('START FAILED · '+e.message);startBtn.disabled=false;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;handTracker?.close();handTracker=null}
 }
 function stopCamera(){active=false;if(raf)cancelAnimationFrame(raf);raf=0;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;handTracker?.close();handTracker=null;handForce=0;scatterPulse=0;lastFist=false;cloudScale=1;handsSeen=0;onHandResults.prevX=null;stage.classList.remove('running');stopBtn.disabled=true;startBtn.disabled=false;say('CAMERA OFF · READY');if(renderer)draw(performance.now())}
 function leave(){stopCamera();root.classList.remove('active');$('home').style.setProperty('display','block','important');document.body.classList.remove('particle-morph-open')}
 window.openAKParticleMorph=()=>{stopCamera();$('home').style.display='none';$('studio').classList.remove('active');for(const id of ['liveCameraStudio','arCreativeStudio','airDrawStudio','handFrameStudio','rasenganStudio'])$(id)?.classList.remove('active');root.classList.add('active');document.body.classList.add('particle-morph-open');say('READY · START CAMERA TO BEGIN')};
 // Keep studio navigation mutually exclusive when switching away from this engine.
 for(const name of ['openAKLiveCamera','openAKARStudio','openAKAirDraw','openAKHandFrame','openAKRasengan','openAKStudio']){const original=window[name];if(typeof original==='function'&&!original.__pmWrapped){const wrapped=function(){stopCamera();root.classList.remove('active');document.body.classList.remove('particle-morph-open');return original.apply(this,arguments)};wrapped.__pmWrapped=true;window[name]=wrapped}}
 $('pmBack').addEventListener('click',leave);startBtn.addEventListener('click',startCamera);stopBtn.addEventListener('click',stopCamera);
 shapeSelect.addEventListener('change',()=>morphTo(shapeSelect.value));autoToggle.addEventListener('change',()=>say(autoToggle.checked?'AUTO MORPH · ON':'MANUAL MORPH · SELECT A SHAPE'));
 density.addEventListener('input',()=>{const n=Number(density.value);densityOut.textContent=n.toLocaleString();if(!geometry)return;pointCount=n;const p=sampleShape(shapes[currentShape],n);geometry.setAttribute('position',new THREE.BufferAttribute(p.pos.slice(),3));geometry.setAttribute('target',new THREE.BufferAttribute(p.pos.slice(),3));geometry.setAttribute('tint',new THREE.BufferAttribute(p.col.slice(),3));geometry.setAttribute('targetTint',new THREE.BufferAttribute(p.col.slice(),3));geometry.setAttribute('motionPart',new THREE.BufferAttribute(p.role.slice(),1));geometry.setAttribute('targetMotionPart',new THREE.BufferAttribute(p.role.slice(),1));material.uniforms.uFromForm.value=currentShape;material.uniforms.uToForm.value=currentShape;material.uniforms.uMorph.value=1;morphing=null});
 flow.addEventListener('input',()=>flowOut.textContent=flow.value+'%');size.addEventListener('input',()=>sizeOut.textContent=size.value+' PX');
 const ro=new ResizeObserver(resize);ro.observe(stage);window.addEventListener('pagehide',stopCamera);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCamera()});
})();