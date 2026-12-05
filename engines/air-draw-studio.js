/* AKVERSE AIR DRAW · isolated camera drawing engine
 * MediaPipe Hands + local canvas rendering. Camera starts only after consent.
 */
(()=>{'use strict';
 const $=id=>document.getElementById(id),root=$('airDrawStudio');if(!root||root.dataset.ready==='1')return;root.dataset.ready='1';
 const video=$('airVideo'),canvas=$('airInk'),ctx=canvas.getContext('2d'),stage=$('airStage'),status=$('airStatus');
 const start=$('airStart'),stop=$('airStop'),color=$('airColor'),size=$('airSize'),glow=$('airGlow'),mode=$('airMode');
 let stream=null,tracker=null,active=false,raf=0,busy=false,lastDetect=0,lastPoint=null,drawing=false,strokes=[],redo=[],held=null,lastPinch=false,lastPalm=null,brush='#ff4fc8',brushSize=5,glowPower=22;
 const palette=['#ff4fc8','#39d9ff','#83f58e','#ffffff','#b78cff','#ffb454'];
 const dpr=()=>Math.min(window.devicePixelRatio||1,2);
 function resize(){const r=stage.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height),d=dpr();canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(d,0,0,d,0,0);redraw()}
 function setStatus(s){status.textContent=s}
 function pointerPoint(x,y){const r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(x-r.left)/r.width)),y:Math.max(0,Math.min(1,(y-r.top)/r.height))}}
 function paintStroke(st){if(!st.points.length)return;const w=canvas.clientWidth,h=canvas.clientHeight;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=st.color;ctx.lineWidth=st.width;ctx.shadowColor=st.color;ctx.shadowBlur=st.glow;ctx.beginPath();ctx.moveTo(st.points[0].x*w,st.points[0].y*h);for(let i=1;i<st.points.length;i++){const a=st.points[i-1],b=st.points[i],mx=(a.x+b.x)/2*w,my=(a.y+b.y)/2*h;ctx.quadraticCurveTo(a.x*w,a.y*h,mx,my)}const p=st.points[st.points.length-1];ctx.lineTo(p.x*w,p.y*h);ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=.9;ctx.lineWidth=Math.max(1,st.width*.28);ctx.strokeStyle='#fff';ctx.stroke();ctx.restore()}
 function redraw(){if(!canvas.width)return;ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);strokes.forEach(paintStroke);if(drawing&&strokes.length)paintStroke(strokes[strokes.length-1])}
 function nearStroke(p){let best=-1,dist=.055;strokes.forEach((s,i)=>s.points.forEach(q=>{const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<dist){dist=d;best=i}}));return best}
 function addPoint(p){if(!drawing){strokes.push({color:brush,width:brushSize,glow:glowPower,points:[p]});drawing=true;redo=[]}const s=strokes[strokes.length-1],prev=s.points[s.points.length-1];if(!prev||Math.hypot(p.x-prev.x,p.y-prev.y)>.0025){s.points.push(p);if(s.points.length>1600)s.points.shift();redraw()}}
 function isExtended(lm,tip,pip){return lm[tip].y<lm[pip].y-.018}
 function handleResults(res){const hands=res.multiHandLandmarks||[];if(!hands.length){drawing=false;lastPoint=null;held=null;lastPinch=false;redraw();return}
  const lm=hands[0],tip=lm[8],thumb=lm[4],p={x:1-tip.x,y:tip.y},pinch=Math.hypot(thumb.x-tip.x,thumb.y-tip.y)<.055;
  const indexUp=isExtended(lm,8,6),middleUp=isExtended(lm,12,10),ringUp=isExtended(lm,16,14),pinkyUp=isExtended(lm,20,18),open=indexUp&&middleUp&&ringUp&&pinkyUp;
  if(pinch&&!lastPinch){held=nearStroke({x:1-(thumb.x+tip.x)/2,y:(thumb.y+tip.y)/2});drawing=false;if(held>=0)setStatus('GRABBED DRAWING · MOVE YOUR PINCHED FINGERS')}
  if(pinch&&held!==null&&held>=0){const q={x:1-(thumb.x+tip.x)/2,y:(thumb.y+tip.y)/2};if(lastPoint){const dx=q.x-lastPoint.x,dy=q.y-lastPoint.y;strokes[held].points=strokes[held].points.map(v=>({x:Math.max(0,Math.min(1,v.x+dx)),y:Math.max(0,Math.min(1,v.y+dy))}));redraw()}}
  if(!pinch&&lastPinch){if(held!==null&&held>=0)setStatus('DRAWING RELEASED');held=null}
  if(open){drawing=false;if(lastPalm){const dx=p.x-lastPalm.x,dy=p.y-lastPalm.y;if(Math.hypot(dx,dy)>.085){const idx=nearStroke(p);if(idx>=0){strokes.splice(idx,1);redo=[];redraw();setStatus('ERASED NEAR YOUR OPEN PALM')}}}lastPalm=p}else lastPalm=null;
  const drawMode=mode.value==='draw';if(drawMode&&indexUp&&!middleUp&&!pinch){addPoint(p);setStatus('AIR DRAW ACTIVE · INDEX FINGER IS YOUR BRUSH')}else drawing=false;
  lastPoint=p;lastPinch=pinch;
 }
 async function loadHands(){if(!window.Hands){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js';s.onload=resolve;s.onerror=()=>reject(new Error('MediaPipe Hands could not load'));document.head.appendChild(s)})}
  tracker=new Hands({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/'+f});tracker.setOptions({maxNumHands:1,modelComplexity:1,minDetectionConfidence:.62,minTrackingConfidence:.58});tracker.onResults(handleResults)}
 async function startCamera(){if(active)return;start.disabled=true;setStatus('LOADING HAND TRACKING…');try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera requires HTTPS and a supported browser');await loadHands();stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false});video.srcObject=stream;await video.play();active=true;stage.classList.add('running');stop.disabled=false;start.disabled=true;setStatus('CAMERA ACTIVE · RAISE ONE INDEX FINGER TO DRAW');loop()}catch(e){setStatus('START FAILED · '+e.message);start.disabled=false;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;if(tracker){tracker.close();tracker=null}}}
 async function loop(now=0){if(!active)return;raf=requestAnimationFrame(loop);if(video.readyState>=2&&now-lastDetect>40&&!busy){lastDetect=now;busy=true;try{await tracker.send({image:video})}catch(e){setStatus('TRACKING ISSUE · '+e.message)}finally{busy=false}}}
 function stopCamera(){active=false;if(raf)cancelAnimationFrame(raf);raf=0;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;if(tracker){tracker.close();tracker=null}stage.classList.remove('running');stop.disabled=true;start.disabled=false;drawing=false;held=null;lastPinch=false;setStatus('CAMERA OFF · YOUR CAMERA IS STOPPED')}
 function leave(){stopCamera();root.classList.remove('active');$('home').style.setProperty('display','block','important');document.body.classList.remove('air-draw-open')}
 window.openAKAirDraw=()=>{stopCamera();$('home').style.display='none';$('studio').classList.remove('active');$('liveCameraStudio').classList.remove('active');$('arCreativeStudio').classList.remove('active');root.classList.add('active');document.body.classList.add('air-draw-open');setStatus('READY · START CAMERA OR DRAW WITH TOUCH')};
 $('airBack').addEventListener('click',leave);start.addEventListener('click',startCamera);stop.addEventListener('click',stopCamera);
 color.addEventListener('input',()=>{brush=color.value});size.addEventListener('input',()=>{brushSize=Number(size.value);$('airSizeValue').textContent=brushSize+' px'});glow.addEventListener('input',()=>{glowPower=Number(glow.value);$('airGlowValue').textContent=glowPower});
 $('airUndo').addEventListener('click',()=>{if(strokes.length){redo.push(strokes.pop());redraw();setStatus('UNDO COMPLETE')}});$('airRedo').addEventListener('click',()=>{if(redo.length){strokes.push(redo.pop());redraw();setStatus('REDO COMPLETE')}});
 $('airClear').addEventListener('click',()=>{strokes=[];redo=[];drawing=false;redraw();setStatus('CANVAS CLEARED')});
 $('airExport').addEventListener('click',()=>{const out=document.createElement('canvas');out.width=canvas.width;out.height=canvas.height;const c=out.getContext('2d');c.fillStyle='#050705';c.fillRect(0,0,out.width,out.height);c.drawImage(canvas,0,0);const a=document.createElement('a');a.download='akverse-air-draw.png';a.href=out.toDataURL('image/png');a.click();setStatus('PNG EXPORTED')});
 canvas.addEventListener('pointerdown',e=>{if(active)return;canvas.setPointerCapture(e.pointerId);const p=pointerPoint(e.clientX,e.clientY);addPoint(p)});canvas.addEventListener('pointermove',e=>{if(!e.buttons||active)return;addPoint(pointerPoint(e.clientX,e.clientY))});canvas.addEventListener('pointerup',()=>{drawing=false;redraw()});canvas.addEventListener('pointercancel',()=>{drawing=false});
 mode.addEventListener('change',()=>{drawing=false;setStatus(mode.value==='draw'?'DRAW MODE · INDEX FINGER TO INK':'GESTURE MODE · PINCH TO GRAB · OPEN-PALM SWIPE TO ERASE')});
 $('air3dToggle').addEventListener('change',e=>{stage.classList.toggle('spatial',e.target.checked);setStatus(e.target.checked?'SPATIAL CANVAS · PERSPECTIVE VIEW':'FLAT CANVAS · FRONT VIEW')});
 const ro=new ResizeObserver(resize);ro.observe(stage);resize();window.addEventListener('pagehide',stopCamera);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCamera()});
})();