// 3D driving range: stations, camera flights, ball flights and the 3D swing replay.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const $=s=>document.querySelector(s);
const canvas=$('#world');
const night=matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.dataset.theme!=='light';
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=night?0.9:1.05;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(50,1,0.05,1200);
const controls=new OrbitControls(camera,canvas);
controls.enableDamping=true;controls.maxPolarAngle=Math.PI*0.49;controls.minDistance=1.2;controls.maxDistance=160;
let dirty=true;controls.addEventListener('change',()=>{dirty=true});

// ---------- sky, light, ground ----------
const SKY=night?{top:'#0f1d33',mid:'#3d4a6b',hor:'#f0a070'}:{top:'#3f86c9',mid:'#8cc3e6',hor:'#e8f3f2'};
scene.fog=new THREE.Fog(new THREE.Color(SKY.hor),120,520);
scene.add(new THREE.Mesh(new THREE.SphereGeometry(600,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{t:{value:new THREE.Color(SKY.top)},m:{value:new THREE.Color(SKY.mid)},h:{value:new THREE.Color(SKY.hor)}},
  vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 t,m,h;varying vec3 p;void main(){float y=max(p.y,0.);vec3 c=mix(h,m,smoothstep(0.,.18,y));c=mix(c,t,smoothstep(.18,.7,y));gl_FragColor=vec4(c,1.);}'})));
scene.add(new THREE.HemisphereLight(night?0x8fa3d6:0xcfe8ff,night?0x1d3324:0x3d6b2e,night?0.9:1.25));
const sun=new THREE.DirectionalLight(night?0xffb27a:0xfff3dc,night?1.4:2.4);
sun.position.set(-40,night?18:70,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:200});scene.add(sun);

function stripeTex(a,b,n=8){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  for(let i=0;i<n;i++){x.fillStyle=i%2?a:b;x.fillRect(i*256/n,0,256/n,256)}
  for(let i=0;i<1800;i++){x.fillStyle=`rgba(0,${40+Math.random()*60|0},0,${Math.random()*.08})`;x.fillRect(Math.random()*256,Math.random()*256,2,2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const grassTex=stripeTex('#5d9b45','#66a64d');grassTex.repeat.set(30,30);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(700,700),new THREE.MeshLambertMaterial({map:grassTex}));
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const fairTex=stripeTex('#79b85a','#86c466',6);fairTex.repeat.set(4,10);
const fair=new THREE.Mesh(new THREE.PlaneGeometry(70,230),new THREE.MeshLambertMaterial({map:fairTex}));
fair.rotation.x=-Math.PI/2;fair.position.set(0,0.01,-110);fair.receiveShadow=true;scene.add(fair);

const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o});
function add(geo,mat,pos,opts={}){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);if(opts.rot)m.rotation.set(...opts.rot);m.castShadow=opts.cast!==false;m.receiveShadow=true;(opts.parent||scene).add(m);return m}
const greenMat=M('#9fd27f');
function flag(x,z,h=2.6){add(new THREE.CylinderGeometry(.03,.03,h,8),M('#f4f4f4'),[x,h/2,z]);
  const f=add(new THREE.PlaneGeometry(.7,.45),M('#e0412b',{side:THREE.DoubleSide}),[x+.36,h-.25,z]);f.castShadow=true;
  add(new THREE.CircleGeometry(.12,16),M('#151515'),[x,.03,z],{rot:[-Math.PI/2,0,0],cast:false});}

// hitting bays
const bays=new THREE.Group();scene.add(bays);
for(let i=-5;i<=5;i++){const x=i*3;
  add(new THREE.BoxGeometry(2.4,.04,1.8),M(i===0?'#2f6e3c':'#3a5a40'),[x,.02,.4],{parent:bays,cast:false});
  add(new THREE.CylinderGeometry(.08,.08,3.2,8),M('#e9e4d6'),[x+1.5,1.6,2.4],{parent:bays});}
add(new THREE.BoxGeometry(34,.18,4.4),M('#b8452f'),[0,3.25,1.2],{parent:bays});
add(new THREE.BoxGeometry(34,3.2,.2),M('#efe8d8'),[0,1.6,3.4],{parent:bays});
const ball=add(new THREE.SphereGeometry(.0214*2.2,20,14),M('#ffffff',{roughness:.4}),[0,.07,0]);

// range targets (about 50, 100, 150 yd)
const TG=[[-10,-46,5,'50'],[9,-91,7,'100'],[0,-137,9,'150']];
for(const [x,z,r] of TG){add(new THREE.CircleGeometry(r,40),greenMat,[x,.03,z],{rot:[-Math.PI/2,0,0],cast:false});
  add(new THREE.RingGeometry(r*.55,r*.6,40),M('#f6f2e4'),[x,.04,z],{rot:[-Math.PI/2,0,0],cast:false});flag(x,z,3.2);}

// putting green
const G=new THREE.Vector3(26,0,6),HOLE=new THREE.Vector3(26,0,3);
add(new THREE.CircleGeometry(10,48),greenMat,[G.x,.03,G.z],{rot:[-Math.PI/2,0,0],cast:false});flag(HOLE.x,HOLE.z,2.2);
for(let i=0;i<6;i++)add(new THREE.SphereGeometry(.047,12,8),M('#fff'),[G.x-5+Math.random()*2,.05,G.z+5+Math.random()*2]);

// scoreboard
const SB=new THREE.Vector3(-20,0,-2);
add(new THREE.BoxGeometry(.25,3.2,.25),M('#3b3b3b'),[SB.x-3.4,1.6,SB.z]);add(new THREE.BoxGeometry(.25,3.2,.25),M('#3b3b3b'),[SB.x+3.4,1.6,SB.z]);
const sbCanvas=document.createElement('canvas');sbCanvas.width=1024;sbCanvas.height=560;
const sbTex=new THREE.CanvasTexture(sbCanvas);sbTex.colorSpace=THREE.SRGBColorSpace;sbTex.anisotropy=8;
add(new THREE.BoxGeometry(7.4,4,.2),M('#1d3a2a'),[SB.x,4.6,SB.z-.02]);
add(new THREE.PlaneGeometry(7,3.6),new THREE.MeshBasicMaterial({map:sbTex,toneMapped:false}),[SB.x,4.6,SB.z+.09],{cast:false});
function drawBoard(d){const x=sbCanvas.getContext('2d');x.fillStyle='#0f2b1d';x.fillRect(0,0,1024,560);
  x.fillStyle='#f2f6ec';x.font='700 52px "Barlow Condensed",sans-serif';x.fillText('LAST ROUND',40,80);
  x.font='600 34px Barlow,sans-serif';x.fillStyle='#ffd34d';x.fillText(d?d.title:'Enter a round in the panel',40,130);
  if(d)d.items.forEach((it,i)=>{const y=190+i*88;x.fillStyle='#d8e6d6';x.font='600 36px Barlow,sans-serif';x.fillText(it.n,40,y+30);
    const w=Math.min(1,Math.abs(it.s)/Math.max(1,...d.items.map(j=>Math.abs(j.s))))*520;x.fillStyle='#21452f';x.fillRect(300,y,560,40);
    x.fillStyle=it.s>0?'#e0412b':'#5fd38a';x.fillRect(300,y,w,40);x.fillStyle='#f2f6ec';x.fillText((Math.abs(it.s)<.05?'':it.s>0?'−':'+')+Math.abs(it.s).toFixed(1),880,y+32)});
  sbTex.needsUpdate=true;dirty=true}
drawBoard(null);

// clubhouse
const CH=new THREE.Vector3(-32,0,22);
add(new THREE.BoxGeometry(14,4.5,9),M('#efe6d2'),[CH.x,2.25,CH.z]);
const roof=add(new THREE.ConeGeometry(9.6,3.4,4,1),M('#8f3a29'),[CH.x,6.2,CH.z],{rot:[0,Math.PI/4,0]});roof.scale.set(1,1,.68);
for(let i=-2;i<=2;i++)add(new THREE.PlaneGeometry(1.6,1.4),new THREE.MeshStandardMaterial({color:night?'#ffd890':'#9cc7da',emissive:night?'#ffb84d':'#000',emissiveIntensity:night?1.2:0}),[CH.x+i*2.6,2.6,CH.z-4.52],{rot:[0,Math.PI,0],cast:false});
add(new THREE.BoxGeometry(2,3,.1),M('#6b4b33'),[CH.x+5.6,1.5,CH.z-4.55],{cast:false});

// trees (instanced)
{const n=170,trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.25,2,6),M('#6b4b33'),n),leaf=new THREE.InstancedMesh(new THREE.ConeGeometry(2.2,6,7),M(night?'#244a32':'#2f6b3e'),n);
  trunk.castShadow=leaf.castShadow=true;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new THREE.Vector3();let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<n;i++){let x,z;if(i<120){x=(i%2?1:-1)*(42+rnd()*40);z=30-rnd()*250}else{x=-90+rnd()*180;z=-225-rnd()*40}
    const k=.8+rnd()*.7;s.set(k,k,k);m.compose(new THREE.Vector3(x,1*k,z),q,s);trunk.setMatrixAt(i,m);m.compose(new THREE.Vector3(x,(2+3)*k,z),q,s);leaf.setMatrixAt(i,m)}
  scene.add(trunk,leaf)}

// station labels (clickable)
function label(text,pos,tab){const c=document.createElement('canvas'),x=c.getContext('2d');x.font='700 64px "Barlow Condensed",sans-serif';
  const w=Math.ceil(x.measureText(text).width)+60;c.width=w;c.height=100;x.font='700 64px "Barlow Condensed",sans-serif';
  x.fillStyle='rgba(16,48,31,.85)';x.beginPath();x.roundRect(0,8,w,84,42);x.fill();x.fillStyle='#fff';x.textBaseline='middle';x.fillText(text,30,52);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));sp.renderOrder=10;
  sp.position.copy(pos);const h=1.1;sp.scale.set(h*w/100,h,1);sp.userData.tab=tab;scene.add(sp);return sp}
const labels=[label('Hitting bay',new THREE.Vector3(0,4.6,1),'swing'),label('The range',new THREE.Vector3(0,5,-30),'fix'),
  label('Practice green',new THREE.Vector3(G.x,3.4,G.z),'plan'),label('Scoreboard',new THREE.Vector3(SB.x,7.4,SB.z),'round'),
  label('Clubhouse',new THREE.Vector3(CH.x,9.2,CH.z),'log')];
TG.forEach(([x,z,r,t])=>{const s=label(t+' yd',new THREE.Vector3(x,4.4,z),null);s.scale.multiplyScalar(1.6)});

// ---------- stations and camera flights ----------
const ST={fix:{p:[.4,1.55,1.9],t:[0,5,-60]},swing:{p:[3.3,1.25,-2.1],t:[-.5,1,.2]},plan:{p:[33,6,19],t:[26,0,5]},
  round:{p:[SB.x+1.5,4.2,SB.z+9],t:[SB.x,4.4,SB.z]},log:{p:[-14,7,2],t:[CH.x,3,CH.z]},green:{p:[26,3.2,13],t:[26,0,4]}};
let fly=null,cur='fix';
function goTo(name,instant){const s=ST[name];if(!s)return;cur=name;
  const range=name==='fix'||name==='green';ideal.visible=name==='fix';if(trail)trail.visible=range;
  labels.forEach(l=>{l.visible=l.userData.tab!==(name==='green'?'fix':name)});
  const to={p:new THREE.Vector3(...s.p),t:new THREE.Vector3(...s.t)};
  if(innerWidth<600&&name!=='fix')to.p.sub(to.t).multiplyScalar(1.5).add(to.t);
  if(instant){camera.position.copy(to.p);controls.target.copy(to.t);controls.update();dirty=true;return}
  fly={from:{p:camera.position.clone(),t:controls.target.clone()},to,t0:performance.now(),dur:1500};controls.enabled=false;}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

// keep the subject clear of the panel
function layout(){const W=innerWidth,H=innerHeight;renderer.setSize(W,H,false);camera.aspect=W/H;
  const p=$('#panel').getBoundingClientRect(),desk=W>860;
  const dx=desk?Math.max(0,W-p.left)/2:0,dy=desk?0:Math.max(0,H-p.top)/2;
  camera.setViewOffset(W,H,dx,dy,W,H);camera.updateProjectionMatrix();dirty=true}
addEventListener('resize',layout);new ResizeObserver(layout).observe($('#panel'));

// ---------- ball flights ----------
const FLIGHT={slice:[-2,32,150,26,8],hook:[2,-32,150,26,8],push:[9,0,140,26,6],pull:[-9,0,140,26,6],shank:[55,4,35,3,10],
  fat:[0,0,70,14,3],thin:[0,0,118,5,26],top:[0,0,16,.5,14]};
const GREEN={chip:{s:[18,0,10],l:[21,0,7.5],e:[22.6,0,6.2],h:1.2},skull:{s:[18,0,10],l:[24,0,5],e:[29.5,0,.4],h:.45},
  lag:{s:[26,0,14],l:[26,0,14],e:[26.1,0,5.1],h:0},short:{s:[26.1,0,4.4],l:[26.1,0,4.4],e:[26.32,0,2.4],h:0}};
const trailMat=new THREE.LineBasicMaterial({color:'#ff5a3c'});
let trail=null,shot=null;
const ideal=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:40},(_,i)=>{const t=i/39;return new THREE.Vector3(0,4*28*t*(1-t)+.07,-137*t)})),new THREE.LineDashedMaterial({color:'#ffffff',dashSize:2,gapSize:1.5,transparent:true,opacity:.7}));
ideal.computeLineDistances();scene.add(ideal);
function pathFor(x){const pts=[];
  if(x.m==='green'){const g=GREEN[x.k],S=new THREE.Vector3(...g.s),Lp=new THREE.Vector3(...g.l),E=new THREE.Vector3(...g.e);
    if(g.h>0)for(let i=0;i<=30;i++){const t=i/30;pts.push(S.clone().lerp(Lp,t).setY(4*g.h*t*(1-t)+.05))}
    else pts.push(S.clone().setY(.05));
    const n=pts.length;for(let i=1;i<=30;i++){const t=1-Math.pow(1-i/30,2);const p=Lp.clone().lerp(E,t);if(x.k==='short')p.x+=Math.sin(t*Math.PI)*.12;pts.push(p.setY(.05))}
    return {pts,split:n,dur:x.k==='lag'?2600:1800}}
  const [dir,curve,dist,peak,roll]=FLIGHT[x.id]||[0,0,150,26,8],a=dir*Math.PI/180;
  for(let i=0;i<=60;i++){const t=i/60;pts.push(new THREE.Vector3(Math.tan(a)*dist*t+curve*t*t,4*peak*t*(1-t)+.07,-dist*t))}
  const e=pts[60],d=e.clone().sub(pts[58]).setY(0).normalize();
  for(let i=1;i<=12;i++){const t=1-Math.pow(1-i/12,2);pts.push(e.clone().addScaledVector(d,roll*t).setY(.07))}
  return {pts,split:61,dur:2600}}
function playShot(x){
  if(trail){scene.remove(trail);trail.geometry.dispose()}
  const {pts,split,dur}=pathFor(x);
  trail=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),trailMat);trail.geometry.setDrawRange(0,1);scene.add(trail);
  ideal.visible=x.m!=='green';shot={pts,split,dur,t0:performance.now()+300};
  if(cur==='fix'||cur==='green')goTo(x.m==='green'?'green':'fix');
}
function stepShot(now){const s=shot,k=Math.min(1,Math.max(0,(now-s.t0)/s.dur));
  // spend 75% of the time in the air, 25% rolling
  const f=k<.75?(k/.75)*(s.split-1):(s.split-1)+((k-.75)/.25)*(s.pts.length-s.split);
  const i=Math.min(s.pts.length-1,Math.floor(f)),fr=f-i,a=s.pts[i],b=s.pts[Math.min(i+1,s.pts.length-1)];
  ball.position.lerpVectors(a,b,fr);trail.geometry.setDrawRange(0,i+2);
  if(k>=1){shot=null;setTimeout(()=>{ball.position.set(0,.07,0);dirty=true},1800)}}

// ---------- 3D swing replay ----------
const rep={group:new THREE.Group(),frames:null,t:0,playing:false,speed:.5,dur:0,joints:[],bones:[],ghost:null};
scene.add(rep.group);
const BONES=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[27,31],[28,32]];
const JOINTS=[0,11,12,13,14,15,16,23,24,25,26,27,28];
function makeSkeleton(color,opacity){
  const mat=new THREE.MeshStandardMaterial({color,roughness:.5,transparent:opacity<1,opacity,depthWrite:opacity===1});
  const g=new THREE.Group(),j={},b=[];
  for(const i of JOINTS){const m=new THREE.Mesh(new THREE.SphereGeometry(i===0?.1:.04,14,10),mat);m.castShadow=opacity===1;g.add(m);j[i]=m}
  for(const pr of BONES){const m=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,1,8),mat);m.castShadow=opacity===1;g.add(m);b.push([pr,m])}
  return {g,j,b}}
const UP=new THREE.Vector3(0,1,0),tmp=new THREE.Vector3();
function pose(sk,P){for(const i of JOINTS)sk.j[i].position.copy(P[i]);
  for(const [[a,c],m] of sk.b){tmp.subVectors(P[c],P[a]);const L=tmp.length()||.001;m.position.copy(P[a]).addScaledVector(tmp,.5);m.scale.set(1,L,1);m.quaternion.setFromUnitVectors(UP,tmp.divideScalar(L))}}
const live=makeSkeleton('#7CFC9A',1);
function setReplay(d){
  rep.group.clear();const F=d.frames.filter(f=>f.wl);if(F.length<5)return;
  // MediaPipe world coords: metres, origin at the hips, y down -> three.js y up
  let raw=F.map(f=>f.wl.map(p=>new THREE.Vector3(p.x,-p.y,-p.z)));
  raw=raw.map((fr,i)=>fr.map((p,j)=>{const a=raw[Math.max(0,i-1)][j],c=raw[Math.min(raw.length-1,i+1)][j];return p.clone().add(a).add(c).multiplyScalar(1/3)}));
  const ph=d.ph,A=raw[ph.address],lead=d.hand==='left'?12:11,trail=d.hand==='left'?11:12;
  const sv=A[lead].clone().sub(A[trail]).setY(0).normalize();
  const q=new THREE.Quaternion().setFromUnitVectors(sv,new THREE.Vector3(0,0,-1));
  raw.forEach(fr=>fr.forEach(p=>p.applyQuaternion(q)));
  const hands=fr=>fr[15].clone().add(fr[16]).multiplyScalar(.5),hips=fr=>fr[23].clone().add(fr[24]).multiplyScalar(.5);
  if(hands(A).x<hips(A).x)raw.forEach(fr=>fr.forEach(p=>{p.x=-p.x}));
  const footY=Math.min(...[27,28,29,30,31,32].map(i=>A[i].y)),hA=hands(A),off=new THREE.Vector3(-.55-hA.x,-footY,-.05-hA.z);
  raw.forEach(fr=>fr.forEach(p=>p.add(off)));
  rep.frames=raw;rep.times=F.map(f=>f.t-F[0].t);rep.dur=rep.times[rep.times.length-1]||1;rep.ph=ph;
  // ghost at address, live skeleton, hand path, swing plane
  const ghost=makeSkeleton('#ffffff',.25);pose(ghost,raw[ph.address]);rep.group.add(ghost.g);rep.group.add(live.g);
  const hp=raw.slice(ph.address,ph.finish+1).map(hands),cols=[];
  const c=(k)=>k<=ph.top-ph.address?[1,1,1]:k<=ph.impact-ph.address?[.88,.25,.17]:[1,.83,.3];
  hp.forEach((_,k)=>cols.push(...c(k)));
  const g=new THREE.BufferGeometry().setFromPoints(hp);g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  rep.group.add(new THREE.Line(g,new THREE.LineBasicMaterial({vertexColors:true,linewidth:2})));
  const top=hands(raw[ph.top]),u=new THREE.Vector3(0,0,1),v=new THREE.Vector3(top.x,top.y,0).normalize(),n=new THREE.Vector3().crossVectors(u,v);
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3.6),new THREE.MeshBasicMaterial({color:'#9fd0ff',transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));
  plane.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u,v,n));plane.position.copy(v).multiplyScalar(1.6);rep.group.add(plane);
  rep.t=rep.times[ph.address];rep.playing=true;showFrame();
  $('#replaybar').hidden=false;$('#rb-play').textContent='Pause';$('#rb-scrub').max=Math.round(rep.dur);
  $('#rb-marks').innerHTML=['address','top','impact','finish'].map(k=>`<button data-t="${rep.times[ph[k]]}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('');
  goTo('swing');dirty=true}
function showFrame(){if(!rep.frames)return;let i=0;while(i<rep.times.length-1&&rep.times[i+1]<=rep.t)i++;
  const j=Math.min(i+1,rep.frames.length-1),span=(rep.times[j]-rep.times[i])||1,f=Math.min(1,Math.max(0,(rep.t-rep.times[i])/span));
  pose(live,rep.frames[i].map((p,k)=>p.clone().lerp(rep.frames[j][k],f)));$('#rb-scrub').value=Math.round(rep.t);dirty=true}
$('#rb-play').onclick=()=>{rep.playing=!rep.playing;$('#rb-play').textContent=rep.playing?'Pause':'Play'};
$('#rb-speed').onchange=e=>{rep.speed=+e.target.value};
$('#rb-scrub').oninput=e=>{rep.playing=false;$('#rb-play').textContent='Play';rep.t=+e.target.value;showFrame()};
$('#rb-marks').onclick=e=>{const b=e.target.closest('button');if(!b)return;rep.playing=false;$('#rb-play').textContent='Play';rep.t=+b.dataset.t;showFrame()};

// ---------- wiring ----------
document.addEventListener('tab',e=>{goTo(e.detail);$('#replaybar').hidden=!(e.detail==='swing'&&rep.frames)});
document.addEventListener('miss',e=>{if(cur==='fix'||cur==='green')playShot(e.detail);else shotQueued=e.detail});
let shotQueued=null;
document.addEventListener('round',e=>drawBoard(e.detail));
document.addEventListener('swing3d',e=>setReplay(e.detail));
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();let down=null;
canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
canvas.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
  ptr.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(ptr,camera);
  const hit=ray.intersectObjects(labels)[0];if(hit&&window.GC)window.GC.tab(hit.object.userData.tab)});

function frame(now){
  requestAnimationFrame(frame);
  if(fly){const k=Math.min(1,(now-fly.t0)/fly.dur),e=ease(k);camera.position.lerpVectors(fly.from.p,fly.to.p,e);controls.target.lerpVectors(fly.from.t,fly.to.t,e);
    if(k>=1){fly=null;controls.enabled=true;if(shotQueued&&cur==='fix'){const s=shotQueued;shotQueued=null;playShot(s)}}dirty=true}
  if(shot){stepShot(now);dirty=true}
  if(rep.playing&&rep.frames){rep.t+=16.7*rep.speed;const end=rep.times[rep.ph.finish]+400;if(rep.t>end)rep.t=rep.times[rep.ph.address];showFrame()}
  if(controls.update())dirty=true;
  if(dirty){renderer.render(scene,camera);dirty=false}
}
layout();
const startTab=(location.hash.slice(1)||'fix');goTo(ST[startTab]?startTab:'fix',true);
requestAnimationFrame(frame);
window.World={playShot,goTo};
if(window.GC&&window.GC.round)window.GC.round();
if(window.GC){const m=window.GC.M.find(x=>x.id===window.GC.store.get('miss','slice'));if(m)shotQueued=m;setTimeout(()=>{if(shotQueued&&cur==='fix'){const s=shotQueued;shotQueued=null;playShot(s)}},800)}
