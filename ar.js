// Life-size AR replay of your swing, powered by the 8th Wall XR Engine (loaded only when you tap "View in AR").
import * as THREE from 'three';
const $=s=>document.querySelector(s);
const ENGINE='https://cdn.jsdelivr.net/npm/@8thwall/engine-binary@1.0.0/dist/xr.js';
let enginePromise=null,running=false,av=null,placed=false,speed=.5,t0=0,frozen=null,reticle=null,arScene=null;

function loadEngine(){
  if(enginePromise)return enginePromise;
  window.THREE=THREE;   // the engine's three.js module looks for a global THREE
  enginePromise=new Promise((res,rej)=>{
    if(window.XR8)return res(window.XR8);
    window.addEventListener('xrloaded',()=>res(window.XR8),{once:true});
    const s=document.createElement('script');s.src=ENGINE;s.async=true;s.crossOrigin='anonymous';s.dataset.preloadChunks='slam';
    s.onerror=()=>rej(new Error('Could not download the AR engine.'));document.head.appendChild(s);
    setTimeout(()=>rej(new Error('The AR engine took too long to load.')),30000);
  });
  return enginePromise}

function msg(t){$('#ar-msg').textContent=t}
function ui(on){$('#ar').hidden=!on;document.body.classList.toggle('in-ar',on)}

// iOS only grants motion and camera access during the tap itself, so ask before any await
function askPermissions(){
  const asks=[];
  for(const E of [window.DeviceMotionEvent,window.DeviceOrientationEvent])if(E&&typeof E.requestPermission==='function')asks.push(E.requestPermission().catch(()=>'denied'));
  if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)asks.push(navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false}).then(st=>{st.getTracks().forEach(t=>t.stop());return 'granted'}).catch(()=>'denied'));
  return Promise.all(asks)}
async function start(){
  const perm=askPermissions();
  av=window.World&&window.World.avatarForAR();
  if(!av){msg('Record or upload a swing first.');ui(true);return}
  document.dispatchEvent(new Event('arstart'));   // stops the pose-tracking camera
  ui(true);msg('Loading AR…');placed=false;frozen=null;
  const got=await perm;if(got.includes('denied')){msg('AR needs camera and motion access. Allow them for this site (on iPhone: Settings › Safari › Camera / Motion & Orientation Access), then tap View in AR again.');return}
  $('#ar-cap').hidden=!av.info;if(av.info){$('#ar-cap b').textContent=av.info.title;$('#ar-cap span').textContent=av.info.fix}
  let XR8;try{XR8=await loadEngine()}catch(e){msg(e.message);return}
  let ok=true;try{ok=XR8.XrDevice.isDeviceBrowserCompatible({allowedDevices:XR8.XrConfig.device().MOBILE})}catch(e){ok=/Android|iPhone|iPad/i.test(navigator.userAgent)}
  if(!ok&&window.Capacitor&&/Android|iPhone|iPad/i.test(navigator.userAgent))ok=true;
  if(!ok){msg('AR needs a phone or tablet: Safari on iPhone/iPad or Chrome on Android. Open this page on your phone to try it.');return}
  window.World.pause(true);
  XR8.XrController.configure({scale:'absolute',disableWorldTracking:false});
  XR8.clearCameraPipelineModules();
  XR8.addCameraPipelineModules([
    XR8.GlTextureRenderer.pipelineModule(),
    XR8.Threejs.pipelineModule(),
    XR8.XrController.pipelineModule(),
    {name:'golfcoach',
     onStart:()=>{
       const {scene,camera,renderer}=XR8.Threejs.xrScene();arScene=scene;
       renderer.shadowMap.enabled=true;
       scene.add(new THREE.HemisphereLight(0xffffff,0x445544,1.4));
       const sun=new THREE.DirectionalLight(0xffffff,1.6);sun.position.set(2,5,3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
       Object.assign(sun.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:12});scene.add(sun,sun.target);
       const shadow=new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.ShadowMaterial({opacity:.35}));shadow.rotation.x=-Math.PI/2;shadow.receiveShadow=true;
       av.group.add(shadow);av.group.visible=false;scene.add(av.group);
       reticle=new THREE.Mesh(new THREE.RingGeometry(.18,.24,40),new THREE.MeshBasicMaterial({color:'#ffd34d'}));reticle.rotation.x=-Math.PI/2;scene.add(reticle);
       camera.position.set(0,1.5,0);XR8.XrController.updateCameraProjectionMatrix({origin:camera.position,facing:camera.quaternion});
       msg('Move your phone slowly side to side, then tap the floor where the ball should be.');t0=performance.now();
     },
     onUpdate:()=>{
       if(!av)return;
       if(!placed&&reticle){const h=XR8.XrController.hitTest(.5,.6,['FEATURE_POINT','ESTIMATED_SURFACE'])[0];
         if(h){reticle.visible=true;reticle.position.set(h.position.x,h.position.y,h.position.z)}else reticle.visible=false}
       if(placed&&!frozen)av.update(performance.now()-t0,speed);
     },
     onException:e=>{let t='';try{t=e&&(e.message||e.type||JSON.stringify(e))}catch(_){t=String(e)}console.warn('XR exception',e);msg('AR stopped: '+t+'. Close and try again, or reload the page.')},
     onCameraStatusChange:({status})=>{if(status==='requesting')msg('Allow camera access to view your swing in AR.');if(status==='failed')msg('Camera access was blocked. Allow it in your browser settings and try again.')}},
  ]);
  XR8.run({canvas:$('#ar-canvas')});running=true;
}
function place(x,y){
  if(!running||!window.XR8)return;
  const h=window.XR8.XrController.hitTest(x/innerWidth,y/innerHeight,['FEATURE_POINT','ESTIMATED_SURFACE'])[0]||(reticle&&reticle.visible?{position:reticle.position}:null);
  if(!h){msg('Could not find the floor there. Move the phone a little and tap again.');return}
  const {scene,camera}=window.XR8.Threejs.xrScene();
  av.group.position.set(h.position.x,h.position.y,h.position.z);
  // turn the golfer to face you (face-on view)
  const d=new THREE.Vector3(camera.position.x-h.position.x,0,camera.position.z-h.position.z);av.group.rotation.y=Math.atan2(-d.z,d.x);
  av.group.visible=true;placed=true;if(reticle)reticle.visible=false;t0=performance.now();
  msg('Walk around your swing. Tap the floor again to move it.');
}
function stop(){
  if(running&&window.XR8){try{window.XR8.stop();window.XR8.clearCameraPipelineModules()}catch(e){}}
  running=false;if(arScene&&av)arScene.remove(av.group);av=null;arScene=null;ui(false);window.World&&window.World.pause(false);
}
$('#ar-canvas').addEventListener('click',e=>place(e.clientX,e.clientY));
$('#ar-close').onclick=stop;
$('#ar-speed').onchange=e=>{speed=+e.target.value;t0=performance.now();frozen=null};
$('#ar-rot').onclick=()=>{if(av)av.group.rotation.y+=Math.PI/2};
$('#ar-phase').onchange=e=>{if(!av)return;const v=e.target.value;if(v==='play'){frozen=null;t0=performance.now()}else{frozen=v;av.freezeAt(v)}};
document.addEventListener('arview',start);
