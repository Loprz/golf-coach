// 3D driving range: stations, camera flights, ball flights and the 3D swing replay.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const $=s=>document.querySelector(s);
const canvas=$('#world');
const night=matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.dataset.theme!=='light';
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=night?0.9:1.05;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(50,1,0.05,1200);
const controls=new OrbitControls(camera,canvas);
controls.enableDamping=true;controls.maxPolarAngle=Math.PI*0.49;controls.minDistance=1.2;controls.maxDistance=160;
let dirty=true;controls.addEventListener('change',()=>{dirty=true});

// ---------- sky, light ----------
const SKY=night?{top:'#0f1d33',mid:'#3d4a6b',hor:'#f0a070'}:{top:'#3f86c9',mid:'#8cc3e6',hor:'#e8f3f2'};
scene.fog=new THREE.Fog(new THREE.Color(SKY.hor),140,560);
scene.add(new THREE.Mesh(new THREE.SphereGeometry(650,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{t:{value:new THREE.Color(SKY.top)},m:{value:new THREE.Color(SKY.mid)},h:{value:new THREE.Color(SKY.hor)}},
  vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 t,m,h;varying vec3 p;void main(){float y=max(p.y,0.);vec3 c=mix(h,m,smoothstep(0.,.18,y));c=mix(c,t,smoothstep(.18,.7,y));gl_FragColor=vec4(c,1.);}'})));
scene.add(new THREE.HemisphereLight(night?0x8fa3d6:0xcfe8ff,night?0x1d3324:0x3d6b2e,night?0.9:1.25));
const sun=new THREE.DirectionalLight(night?0xffb27a:0xfff3dc,night?1.4:2.4);
sun.position.set(-40,night?18:70,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,far:220});scene.add(sun);

function stripeTex(a,b,n=8){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  for(let i=0;i<n;i++){x.fillStyle=i%2?a:b;x.fillRect(i*256/n,0,256/n,256)}
  for(let i=0;i<1800;i++){x.fillStyle=`rgba(0,${40+Math.random()*60|0},0,${Math.random()*.08})`;x.fillRect(Math.random()*256,Math.random()*256,2,2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o});
function add(geo,mat,pos,opts={}){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);if(opts.rot)m.rotation.set(...opts.rot);m.castShadow=opts.cast!==false;m.receiveShadow=true;(opts.parent||scene).add(m);return m}
const greenMat=M('#9fd27f');
const rig=new THREE.Group();scene.add(rig);let bx=0,bz=0;
const ball=add(new THREE.SphereGeometry(.0214*2.2,20,14),M('#ffffff',{roughness:.4}),[0,.07,0],{parent:rig});
add(new THREE.BoxGeometry(2.5,.05,1.9),M('#2f6e3c'),[0,.025,.4],{parent:rig,cast:false});

// ---------- sites ----------
// Everything that depends on the place lives in `site` and is rebuilt when the course changes.
let site=null,hAt=()=>0,imageryPref='esri';try{imageryPref=localStorage.getItem('gc-imagery')||'esri'}catch(e){}const siteGroup=new THREE.Group();scene.add(siteGroup);
let labels=[];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function flag(g,x,z,h=2.6){const y=hAt(x,z);add(new THREE.CylinderGeometry(.03,.03,h,8),M('#f4f4f4'),[x,y+h/2,z],{parent:g});
  add(new THREE.PlaneGeometry(.7,.45),M('#e0412b',{side:THREE.DoubleSide}),[x+.36,y+h-.25,z],{parent:g});
  add(new THREE.CircleGeometry(.12,16),M('#151515'),[x,y+.03,z],{rot:[-Math.PI/2,0,0],cast:false,parent:g});}
function label(text,pos,tab,big=1){const c=document.createElement('canvas'),x=c.getContext('2d');x.font='700 64px "Barlow Condensed",sans-serif';
  const w=Math.ceil(x.measureText(text).width)+60;c.width=w;c.height=100;x.font='700 64px "Barlow Condensed",sans-serif';
  x.fillStyle='rgba(16,48,31,.85)';x.beginPath();x.roundRect(0,8,w,84,42);x.fill();x.fillStyle='#fff';x.textBaseline='middle';x.fillText(text,30,52);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));sp.renderOrder=10;
  sp.position.copy(pos);const h=1.1*big;sp.scale.set(h*w/100,h,1);sp.userData.tab=tab;siteGroup.add(sp);return sp}

function bays(g,from,to){
  for(let i=from;i<=to;i++){const x=i*3;
    add(new THREE.BoxGeometry(2.4,.04,1.8),M('#3a5a40'),[x,.02,.4],{parent:g,cast:false});
    add(new THREE.CylinderGeometry(.08,.08,3.2,8),M('#e9e4d6'),[x+1.5,1.6,2.4],{parent:g});}
  const L=(to-from+1)*3+4,cx=(from+to)*1.5;
  add(new THREE.BoxGeometry(L,.18,4.4),M('#b8452f'),[cx,3.25,1.2],{parent:g});
  add(new THREE.BoxGeometry(L,3.2,.2),M('#efe8d8'),[cx,1.6,3.4],{parent:g});}

const sbCanvas=document.createElement('canvas');sbCanvas.width=1024;sbCanvas.height=560;
const sbTex=new THREE.CanvasTexture(sbCanvas);sbTex.colorSpace=THREE.SRGBColorSpace;sbTex.anisotropy=8;
let boardData=null;
function drawBoard(d){boardData=d;const x=sbCanvas.getContext('2d');x.fillStyle='#0f2b1d';x.fillRect(0,0,1024,560);
  x.fillStyle='#f2f6ec';x.font='700 52px "Barlow Condensed",sans-serif';x.fillText('LAST ROUND',40,80);
  x.font='600 34px Barlow,sans-serif';x.fillStyle='#ffd34d';x.fillText(d?d.title:'Enter a round in the panel',40,130);
  if(d)d.items.forEach((it,i)=>{const y=190+i*88;x.fillStyle='#d8e6d6';x.font='600 36px Barlow,sans-serif';x.fillText(it.n,40,y+30);
    const w=Math.min(1,Math.abs(it.s)/Math.max(1,...d.items.map(j=>Math.abs(j.s))))*520;x.fillStyle='#21452f';x.fillRect(300,y,560,40);
    x.fillStyle=it.s>0?'#e0412b':'#5fd38a';x.fillRect(300,y,w,40);x.fillStyle='#f2f6ec';x.fillText((Math.abs(it.s)<.05?'':it.s>0?'−':'+')+Math.abs(it.s).toFixed(1),880,y+32)});
  sbTex.needsUpdate=true;dirty=true}
function scoreboard(g,P){const y=hAt(P.x,P.z);
  add(new THREE.BoxGeometry(.25,3.2,.25),M('#3b3b3b'),[P.x-3.4,y+1.6,P.z],{parent:g});add(new THREE.BoxGeometry(.25,3.2,.25),M('#3b3b3b'),[P.x+3.4,y+1.6,P.z],{parent:g});
  add(new THREE.BoxGeometry(7.4,4,.2),M('#1d3a2a'),[P.x,y+4.6,P.z-.02],{parent:g});
  add(new THREE.PlaneGeometry(7,3.6),new THREE.MeshBasicMaterial({map:sbTex,toneMapped:false}),[P.x,y+4.6,P.z+.09],{cast:false,parent:g});}
function clubhouse(g,P,s=1){const y=hAt(P.x,P.z);
  add(new THREE.BoxGeometry(14*s,4.5,9*s),M('#efe6d2'),[P.x,y+2.25,P.z],{parent:g});
  const roof=add(new THREE.ConeGeometry(9.6*s,3.4,4,1),M('#8f3a29'),[P.x,y+6.2,P.z],{rot:[0,Math.PI/4,0],parent:g});roof.scale.set(1,1,.68);
  for(let i=-2;i<=2;i++)add(new THREE.PlaneGeometry(1.6,1.4),new THREE.MeshStandardMaterial({color:night?'#ffd890':'#9cc7da',emissive:night?'#ffb84d':'#000',emissiveIntensity:night?1.2:0}),[P.x+i*2.6*s,y+2.6,P.z-4.52*s],{rot:[0,Math.PI,0],cast:false,parent:g});}
function puttingGreen(g,P,r=10){const y=hAt(P.x,P.z);add(new THREE.CircleGeometry(r,48),greenMat,[P.x,y+.04,P.z],{rot:[-Math.PI/2,0,0],cast:false,parent:g});
  const H=P.clone().add(V(0,0,-3));flag(g,H.x,H.z,2.2);
  for(let i=0;i<6;i++)add(new THREE.SphereGeometry(.047,12,8),M('#fff'),[P.x-5+Math.random()*2,y+.06,P.z+5+Math.random()*2],{parent:g});}
function trees(g,list,oak){const n=list.length,trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.25,2,6),M('#6b4b33'),n),
  leaf=new THREE.InstancedMesh(oak?new THREE.IcosahedronGeometry(1,1):new THREE.ConeGeometry(2.2,6,7),M(night?'#244a32':oak?'#3a6b35':'#2f6b3e',{flatShading:oak}),n);
  trunk.castShadow=leaf.castShadow=true;const m=new THREE.Matrix4(),q=new THREE.Quaternion();
  list.forEach(([x,z,r],i)=>{const y=hAt(x,z);
    if(oak){const th=Math.max(1.6,r*.55);m.compose(V(x,y+th/2,z),q,V(1,th/2,1));trunk.setMatrixAt(i,m);m.compose(V(x,y+th+r*.55,z),q,V(r,r*.75,r));leaf.setMatrixAt(i,m)}
    else{const k=r;m.compose(V(x,y+k,z),q,V(k,k,k));trunk.setMatrixAt(i,m);m.compose(V(x,y+5*k,z),q,V(k,k,k));leaf.setMatrixAt(i,m)}});
  g.add(trunk,leaf)}

function stations(S){const G=S.G,SB=S.SB,CH=S.CH;
  return {fix:{p:[.4,1.55,1.9],t:[0,5,-60]},swing:{p:[3.3,1.25,-2.1],t:[-.5,1,.2]},
    plan:{p:[G.x+7,G.y+6,G.z+13],t:[G.x,G.y,G.z-1]},green:{p:[G.x,G.y+3.2,G.z+7],t:[G.x,G.y,G.z-2]},
    round:{p:[SB.x+1.5,SB.y+4.2,SB.z+9],t:[SB.x,SB.y+4.4,SB.z]},aerial:{p:[150,190,60],t:[-20,0,-130]},log:{p:[CH.x+18,CH.y+7,CH.z-20],t:[CH.x,CH.y+3,CH.z]}}}

function buildGeneric(){
  hAt=()=>0;const g=siteGroup;
  const grassTex=stripeTex('#5d9b45','#66a64d');grassTex.repeat.set(30,30);
  const ground=add(new THREE.PlaneGeometry(700,700),new THREE.MeshLambertMaterial({map:grassTex}),[0,0,0],{rot:[-Math.PI/2,0,0],cast:false,parent:g});
  const fairTex=stripeTex('#79b85a','#86c466',6);fairTex.repeat.set(4,10);
  add(new THREE.PlaneGeometry(70,230),new THREE.MeshLambertMaterial({map:fairTex}),[0,.01,-110],{rot:[-Math.PI/2,0,0],cast:false,parent:g});
  bays(g,-5,5);
  const TG=[[-10,-46,5,'50'],[9,-91,7,'100'],[0,-137,9,'150']];
  for(const [x,z,r,t] of TG){add(new THREE.CircleGeometry(r,40),greenMat,[x,.03,z],{rot:[-Math.PI/2,0,0],cast:false,parent:g});
    add(new THREE.RingGeometry(r*.55,r*.6,40),M('#f6f2e4'),[x,.04,z],{rot:[-Math.PI/2,0,0],cast:false,parent:g});flag(g,x,z,3.2);label(t+' yd',V(x,4.4,z),null,1.6)}
  const S={G:V(26,0,6),SB:V(-20,0,-2),CH:V(-32,0,22),name:'Practice range',bays:{x0:-16.5,pitch:3,n:11,z:0}};
  puttingGreen(g,S.G);scoreboard(g,S.SB);clubhouse(g,S.CH);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,list=[];
  for(let i=0;i<170;i++){let x,z;if(i<120){x=(i%2?1:-1)*(42+rnd()*40);z=30-rnd()*250}else{x=-90+rnd()*180;z=-225-rnd()*40}list.push([x,z,.8+rnd()*.7])}
  trees(g,list,false);
  return S}

function utm2ll(E,N,zone=11){const a=6378137,f=1/298.257223563,e2=f*(2-f),k0=.9996,ep2=e2/(1-e2),x=E-500000,M=N/k0,
  mu=M/(a*(1-e2/4-3*e2*e2/64-5*e2**3/256)),e1=(1-Math.sqrt(1-e2))/(1+Math.sqrt(1-e2)),
  p=mu+(3*e1/2-27*e1**3/32)*Math.sin(2*mu)+(21*e1*e1/16-55*e1**4/32)*Math.sin(4*mu)+(151*e1**3/96)*Math.sin(6*mu),
  C=ep2*Math.cos(p)**2,T=Math.tan(p)**2,Nn=a/Math.sqrt(1-e2*Math.sin(p)**2),Rr=a*(1-e2)/(1-e2*Math.sin(p)**2)**1.5,D=x/(Nn*k0),
  lat=p-(Nn*Math.tan(p)/Rr)*(D*D/2-(5+3*T+10*C-4*C*C-9*ep2)*D**4/24),lon=(D-(1+2*T+C)*D**3/6)/Math.cos(p)+((zone-1)*6-180+3)*Math.PI/180;
  return [lat*180/Math.PI,lon*180/Math.PI]}
const mercPx=(lat,lon,z)=>{const n=256*2**z;return [(lon+180)/360*n,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n]};
async function esriTexture(meta){
  const im=meta.imagery_esri,z=im.zoom,[X0,Y0,X1,Y1]=meta.extent;
  const cs=[[X0,Y0],[X0,Y1],[X1,Y0],[X1,Y1]].map(([E,N])=>mercPx(...utm2ll(E,N),z));
  const tx0=Math.floor(Math.min(...cs.map(c=>c[0]))/256),tx1=Math.floor(Math.max(...cs.map(c=>c[0]))/256),
        ty0=Math.floor(Math.min(...cs.map(c=>c[1]))/256),ty1=Math.floor(Math.max(...cs.map(c=>c[1]))/256);
  const W=(tx1-tx0+1)*256,H=(ty1-ty0+1)*256,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const load=(x,y)=>new Promise((res,rej)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{g.drawImage(i,(x-tx0)*256,(y-ty0)*256);res()};i.onerror=rej;
    i.src=im.tile_url.replace('{release}',im.wayback_release).replace('{z}',z).replace('{y}',y).replace('{x}',x)});
  const jobs=[];for(let x=tx0;x<=tx1;x++)for(let y=ty0;y<=ty1;y++)jobs.push(load(x,y));
  await Promise.race([Promise.all(jobs),new Promise((_,rej)=>setTimeout(()=>rej(new Error('Esri tiles timed out')),15000))]);
  const tex=new THREE.CanvasTexture(cv);
  return {tex,uv:(E,N)=>{const [px,py]=mercPx(...utm2ll(E,N),z);return [(px-tx0*256)/W,1-(py-ty0*256)/H]}}}
async function buildValleyOaks(){
  const base='sites/valley-oaks/';
  const [meta,hb]=await Promise.all([fetch(base+'site.json').then(r=>r.json()),fetch(base+'height.bin').then(r=>r.arrayBuffer())]);
  let tex,uvf=null,imagery='naip';
  if(imageryPref!=='naip'&&meta.imagery_esri){try{const r=await esriTexture(meta);tex=r.tex;uvf=r.uv;imagery='esri'}catch(e){console.warn(e)}}
  if(!tex)tex=await new THREE.TextureLoader().loadAsync(base+'naip.jpg');
  const gw=meta.grid.w,gh=meta.grid.h,cell=meta.grid.cell_m,hs=new Uint16Array(hb),[X0,Y0,X1,Y1]=meta.extent,[E0,N0]=meta.origin_utm;
  const Hh=(c,r)=>hs[Math.min(gh-1,Math.max(0,r))*gw+Math.min(gw-1,Math.max(0,c))]/1000-20;
  hAt=(x,z)=>{const E=E0-z,N=N0-x,c=(E-X0)/cell-.5,r=(Y1-N)/cell-.5;if(c<0||r<0||c>gw-1||r>gh-1)return -.3;
    const c0=Math.floor(c),r0=Math.floor(r),fc=c-c0,fr=r-r0;
    return (Hh(c0,r0)*(1-fc)+Hh(c0+1,r0)*fc)*(1-fr)+(Hh(c0,r0+1)*(1-fc)+Hh(c0+1,r0+1)*fc)*fr};
  // flatten the tee strip so the mats sit level
  const flat=(x,z,y)=>(x>-44&&x<45&&z>-8&&z<2.5)?0:y;
  const pos=new Float32Array(gw*gh*3),uv=new Float32Array(gw*gh*2),idx=[];
  for(let r=0;r<gh;r++)for(let c=0;c<gw;c++){const i=r*gw+c,E=X0+(c+.5)*cell,N=Y1-(r+.5)*cell,x=N0-N,z=E0-E;
    pos.set([x,flat(x,z,Hh(c,r)),z],i*3);uv.set(uvf?uvf(E,N):[(E-X0)/(X1-X0),(N-Y0)/(Y1-Y0)],i*2);
    if(c<gw-1&&r<gh-1)idx.push(i,i+1,i+gw,i+1,i+gw+1,i+gw)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const terr=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide}));terr.receiveShadow=true;
  const g=siteGroup;g.add(terr);
  // surrounding farmland: a big square with a hole where the real terrain is
  {const xa=N0-Y1+4,xb=N0-Y0-4,za=E0-X1+4,zb=E0-X0-4,sh=new THREE.Shape([[-700,-700],[700,-700],[700,700],[-700,700]].map(p=>new THREE.Vector2(...p)));
   sh.holes.push(new THREE.Path([new THREE.Vector2(xa,-za),new THREE.Vector2(xa,-zb),new THREE.Vector2(xb,-zb),new THREE.Vector2(xb,-za)]));
   add(new THREE.ShapeGeometry(sh),M('#8a8f58'),[0,-.4,0],{rot:[-Math.PI/2,0,0],cast:false,parent:g})}
  const B=meta.bays,pitch=(B.x1-B.x0)/B.n;
  for(let i=0;i<B.n;i++){const x=B.x0+(i+.5)*pitch;add(new THREE.BoxGeometry(pitch-.6,.04,1.8),M('#3a5a40'),[x,.02,B.mat_z],{parent:g,cast:false});
    add(new THREE.BoxGeometry(.05,.9,1.1),M('#c9c3b5'),[x+pitch/2,.45,B.mat_z+.9],{parent:g})}
  const rz=(B.roof_z[0]+B.roof_z[1])/2,rd=B.roof_z[1]-B.roof_z[0],rl=B.x1-B.x0;
  add(new THREE.BoxGeometry(rl,.2,rd),M('#f2f0ea'),[(B.x0+B.x1)/2,3.9,rz],{parent:g});
  for(let i=0;i<=B.n;i+=2)for(const zz of [B.roof_z[0]+.3,B.roof_z[1]-.3])add(new THREE.CylinderGeometry(.1,.1,3.9,8),M('#3b3b3b'),[B.x0+i*pitch,1.95,zz],{parent:g});
  {const P=meta.patio;add(new THREE.BoxGeometry(P.x[1]-P.x[0],.2,(P.z[1]-P.z[0])*.6),M('#f2f0ea'),[(P.x[0]+P.x[1])/2,3.6,(P.z[0]+P.z[1])/2],{parent:g})}
  const bayCfg={x0:B.x0,pitch,n:B.n,z:B.mat_z};
  for(const [x,z,t] of meta.targets){flag(g,x,z,3.2);label(t+' yd',V(x,hAt(x,z)+4.4,z),null,1.6)}
  const S={G:V(46,0,14),SB:V(-30,0,16),CH:V(...[meta.clubhouse[0],0,meta.clubhouse[1]]),name:meta.name,meta,bays:bayCfg,imagery};
  for(const k of ['G','SB','CH'])S[k].y=hAt(S[k].x,S[k].z);
  puttingGreen(g,S.G,7);scoreboard(g,S.SB);clubhouse(g,S.CH,.9);
  const clear=[S.SB,S.G,S.CH].map(P=>[P.x,P.z]);
  trees(g,meta.trees.filter(t=>t[2]>=1.2&&!(t[0]>-70&&t[0]<46&&t[1]>-18&&t[1]<20)&&clear.every(([x,z])=>Math.hypot(t[0]-x,t[1]-z)>12)&&!(t[0]>-50&&t[0]<10&&t[1]>2&&t[1]<16)),true);
  return S}

async function setSite(name){
  siteGroup.traverse(o=>{if(o.geometry)o.geometry.dispose()});siteGroup.clear();labels=[];
  try{site=name==='valley-oaks'?await buildValleyOaks():buildGeneric()}
  catch(e){console.error(e);site=buildGeneric();name='generic'}
  site.key=name;ST=stations(site);
  const sel=$('#s-bay'),Bc=site.bays;let n=Math.ceil(Bc.n/2);try{n=+localStorage.getItem('gc-bay-'+name)||n}catch(e){}
  n=Math.min(Bc.n,Math.max(1,n));
  if(sel){sel.innerHTML=Array.from({length:Bc.n},(_,i)=>`<option value="${i+1}">Bay ${i+1}</option>`).join('');sel.value=n}
  bx=Bc.x0+(n-.5)*Bc.pitch;bz=Bc.z;rig.position.set(bx,0,bz);
  labels=[label('Hitting bay',V(bx,5.2,bz+1),'swing'),label('The range',V(0,5,-30),'fix'),
    label('Practice green',V(site.G.x,site.G.y+3.4,site.G.z),'plan'),label('Scoreboard',V(site.SB.x,site.SB.y+7.4,site.SB.z),'round'),
    label('Clubhouse',V(site.CH.x,site.CH.y+9.2,site.CH.z),'plan')];
  
  ideal.position.y=0;drawBoard(boardData);
  const cr=$('#credit');if(cr){cr.hidden=name!=='valley-oaks';
    cr.textContent=site.imagery==='esri'?'Imagery: Esri, Maxar, Earthstar Geographics (World Imagery Wayback, Nov 2025) · Elevation: USGS 3DEP · Flags approximate'
      :'Imagery: USDA NAIP (Jun 2022, before the remodel) · Elevation: USGS 3DEP · Flags approximate'}
  const isel=$('#imagery');if(isel){isel.hidden=name!=='valley-oaks';isel.value=site.imagery||'naip'}
  goTo(cur,true);dirty=true}

// ---------- stations and camera flights ----------
let ST={};
let fly=null,cur='fix';
function goTo(name,instant){cur=name;const s=ST[name];if(!s)return;
  const range=name==='fix'||name==='green'||name==='real';ideal.visible=name==='fix';if(trail)trail.visible=range;
  const hide=name==='green'?['fix','plan']:name==='setup'||name==='real'?['swing','fix']:[name];labels.forEach(l=>{l.visible=!hide.includes(l.userData.tab)});
  const to={p:new THREE.Vector3(...s.p),t:new THREE.Vector3(...s.t)};
  if(['fix','swing','setup'].includes(name)){to.p.x+=bx;to.t.x+=bx;to.p.z+=bz;to.t.z+=bz}
  // portrait phones see a narrow slice horizontally, so pull back further (the phone-placement view is the widest)
  if(camera.aspect<0.75&&!['fix','focus','real'].includes(name))to.p.sub(to.t).multiplyScalar(name==='setup'?2.6:name==='round'?2.2:1.5).add(to.t);
  if(instant){camera.position.copy(to.p);controls.target.copy(to.t);controls.update();dirty=true;return}
  fly={from:{p:camera.position.clone(),t:controls.target.clone()},to,t0:performance.now(),dur:1500};controls.enabled=false;}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

// keep the subject clear of the panel
const cardsMode=()=>document.body.classList.contains('mode-cards');
function layout(){const inCard=cardsMode()&&canvas.parentElement!==document.body;
  const W=inCard?Math.max(1,canvas.clientWidth):innerWidth,H=inCard?Math.max(1,canvas.clientHeight):innerHeight;renderer.setSize(W,H,false);camera.aspect=W/H;
  if(inCard){camera.clearViewOffset();camera.updateProjectionMatrix();dirty=true;return}
  const p=$('#panel').getBoundingClientRect(),desk=W>860,hb=desk?0:$('.hud').getBoundingClientRect().bottom;
  // phones: centre the scene in the strip between the header and the bottom sheet
  const dx=desk?Math.max(0,W-p.left)/2:0,dy=desk?0:Math.max(0,H-Math.min(H,p.top)-hb)/2;
  camera.setViewOffset(W,H,dx,dy,W,H);camera.updateProjectionMatrix();dirty=true}
addEventListener('resize',()=>{layout();if(!fly)goTo(cur,true)});new ResizeObserver(layout).observe($('#panel'));new ResizeObserver(layout).observe(canvas);
$('#panel').addEventListener('transitionend',layout);

// ---------- ball flights ----------
const FLIGHT={slice:[-2,32,150,26,8],hook:[2,-32,150,26,8],push:[9,0,140,26,6],pull:[-9,0,140,26,6],shank:[55,4,35,3,10],
  fat:[0,0,70,14,3],thin:[0,0,118,5,26],top:[0,0,16,.5,14]};
// short-game paths as offsets from the practice green centre
const GREEN={chip:{s:[-8,0,4],l:[-5,0,1.5],e:[-3.4,0,.2],h:1.2},skull:{s:[-8,0,4],l:[-2,0,-1],e:[3.5,0,-5.6],h:.45},
  lag:{s:[0,0,8],l:[0,0,8],e:[.1,0,-.9],h:0},short:{s:[.1,0,-1.6],l:[.1,0,-1.6],e:[.32,0,-3.6],h:0}};
const trailMat=new THREE.LineBasicMaterial({color:'#ff5a3c'});
let trail=null,shot=null;
const ideal=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:40},(_,i)=>{const t=i/39;return new THREE.Vector3(0,4*28*t*(1-t)+.07,-137*t)})),new THREE.LineDashedMaterial({color:'#ffffff',dashSize:2,gapSize:1.5,transparent:true,opacity:.7}));
ideal.computeLineDistances();rig.add(ideal);
function pathFor(x){const pts=[];
  if(x.m==='green'){const g=GREEN[x.k],o=site.G,y0=o.y+.05,S=V(...g.s).add(o),Lp=V(...g.l).add(o),E=V(...g.e).add(o);
    if(g.h>0)for(let i=0;i<=30;i++){const t=i/30;pts.push(S.clone().lerp(Lp,t).setY(y0+4*g.h*t*(1-t)))}
    else pts.push(S.clone().setY(y0));
    const n=pts.length;for(let i=1;i<=30;i++){const t=1-Math.pow(1-i/30,2);const p=Lp.clone().lerp(E,t);if(x.k==='short')p.x+=Math.sin(t*Math.PI)*.12;pts.push(p.setY(y0))}
    return {pts,split:n,dur:x.k==='lag'?2600:1800}}
  const [dir,curve,dist,peak,roll]=FLIGHT[x.id]||[0,0,150,26,8],a=dir*Math.PI/180;
  for(let i=0;i<=60;i++){const t=i/60,px=Math.tan(a)*dist*t+curve*t*t,pz=-dist*t;pts.push(V(px,4*peak*t*(1-t)+.07+hAt(px+bx,pz+bz)*t*t,pz))}
  const e=pts[60],d=e.clone().sub(pts[58]).setY(0).normalize();
  for(let i=1;i<=12;i++){const t=1-Math.pow(1-i/12,2);const p=e.clone().addScaledVector(d,roll*t);pts.push(p.setY(hAt(p.x+bx,p.z+bz)+.07))}
  return {pts,split:61,dur:2600}}
// a measured shot (Toptracer numbers): yards/feet in, metres out; +x is right of the target line
let realTag=null;
// When the physics model fitted the shot (shotphys.js), fly its trajectory, evenly spaced in time
function physPath(d){const yd=.9144,tr=d.phys.pts,n=60,T=tr[tr.length-1].t,pts=[];let j=0;
  for(let i=0;i<=n;i++){const t=T*i/n;while(j<tr.length-2&&tr[j+1].t<t)j++;const a=tr[j],b=tr[j+1],f=Math.min(1,Math.max(0,(t-a.t)/((b.t-a.t)||1)));
    const x=a.y+(b.y-a.y)*f,y=a.z+(b.z-a.z)*f,z=-(a.x+(b.x-a.x)*f);pts.push(V(x,y+.07+hAt(x+bx,z+bz)*(i/n)**2,z))}
  const e=pts[n],dir=e.clone().sub(pts[n-3]).setY(0).normalize(),roll=Math.max(0,((d.total||d.carry||0)-(d.carry||0))*yd);
  for(let i=1;i<=12;i++){const t=1-Math.pow(1-i/12,2),p=e.clone().addScaledVector(dir,roll*t);pts.push(p.setY(hAt(p.x+bx,p.z+bz)+.07))}
  return {pts,split:n+1,dur:Math.min(9000,Math.max(3000,T*1000/.75))}}
function realPath(d){if(d.phys&&d.phys.pts&&d.phys.pts.length>4)return physPath(d);const yd=.9144,ft=.3048,C=(d.carry||0)*yd,T=Math.max(C,(d.total||d.carry||0)*yd),Hh=Math.max(1,(d.height||C*.12/ft)*ft),
  off=(d.offline||0)*yd,cv=(d.curve||0)*yd,st=off-cv,pts=[];
  for(let i=0;i<=60;i++){const t=i/60,u=Math.pow(t,1.3);pts.push(V(st*t+cv*t*t,4*u*(1-u)+.07,-C*t))}
  // rescale height so the peak matches the measured apex
  let mx=0;pts.forEach(p=>mx=Math.max(mx,p.y));pts.forEach((p,i)=>{p.y=(p.y-.07)*(Hh/(mx-.07||1))+.07+hAt(p.x+bx,p.z+bz)*(i/60)**2});
  const e=pts[60],dir=e.clone().sub(pts[57]).setY(0).normalize(),roll=T-C;
  for(let i=1;i<=12;i++){const t=1-Math.pow(1-i/12,2),p=e.clone().addScaledVector(dir,roll*t);pts.push(p.setY(hAt(p.x+bx,p.z+bz)+.07))}
  return {pts,split:61,dur:3000}}
function playReal(d){
  if(!site)return;if(trail){trail.removeFromParent();trail.geometry.dispose()}
  const {pts,split,dur}=realPath(d);
  const segs=pts.length-1;trail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),segs,.35,6),new THREE.MeshBasicMaterial({color:'#ffd34d'}));trail.geometry.setDrawRange(0,0);rig.add(trail);
  if(realTag){realTag.removeFromParent();realTag=null}
  const land=pts[pts.length-1];
  realTag=tag(`${d.phys&&d.phys.name?d.phys.name+' · ':''}${d.carry} yd carry${d.offline?` · ${Math.abs(d.offline)} yd ${d.offline>0?'right':'left'}`:''}`,land.clone().setY(land.y+6),rig,5,'rgba(120,90,0,.92)');
  shot={pts,split,dur,t0:performance.now()+500,green:false,perSeg:36};
  if(!cardsMode()&&innerWidth<=860){$('#panel').classList.add('min');setTimeout(layout,420)}
  if(focused)clearFocus();rep.group.visible=false;$('#replaybar').hidden=true;
  ST.real={p:[bx+(d.offline>0?-14:14),24,bz-4],t:[bx+land.x*.55,0,bz+land.z*.62]};goTo('real');
  setTimeout(()=>{rep.group.visible=true},dur+2500);
}
document.addEventListener('realshot',e=>playReal(e.detail));
function playShot(x){
  if(!site)return;if(realTag){realTag.removeFromParent();realTag=null}
  if(trail){trail.removeFromParent();trail.geometry.dispose()}
  const {pts,split,dur}=pathFor(x);
  trail=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),trailMat);trail.geometry.setDrawRange(0,1);(x.m==='green'?scene:rig).add(trail);
  shot={pts,split,dur,t0:performance.now()+300,green:x.m==='green'};
  if(cur==='fix'||cur==='green')goTo(x.m==='green'?'green':'fix');
}
function stepShot(now){const s=shot,k=Math.min(1,Math.max(0,(now-s.t0)/s.dur));
  // spend 75% of the time in the air, 25% rolling
  const f=k<.75?(k/.75)*(s.split-1):(s.split-1)+((k-.75)/.25)*(s.pts.length-s.split);
  const i=Math.min(s.pts.length-1,Math.floor(f)),fr=f-i,a=s.pts[i],b=s.pts[Math.min(i+1,s.pts.length-1)];
  ball.position.lerpVectors(a,b,fr);if(s.green){ball.position.x-=bx;ball.position.z-=bz}trail.geometry.setDrawRange(0,s.perSeg?(i+1)*s.perSeg:i+2);
  if(k>=1){shot=null;setTimeout(()=>{ball.position.set(0,.07,0);dirty=true},1800)}}

// ---------- 3D swing replay ----------
const rep={group:new THREE.Group(),frames:null,t:0,playing:false,speed:.5,dur:0,joints:[],bones:[],ghost:null};
rig.add(rep.group);
const BONES=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[27,31],[28,32]];
const JOINTS=[0,11,12,13,14,15,16,23,24,25,26,27,28];
function makeSkeleton(color,opacity){
  const mat=new THREE.MeshStandardMaterial({color,roughness:.5,transparent:opacity<1,opacity,depthWrite:opacity===1,side:THREE.DoubleSide});
  const g=new THREE.Group(),j={},b=[];
  for(const i of JOINTS){const m=new THREE.Mesh(new THREE.SphereGeometry(i===0?.1:.045,14,10),mat);m.castShadow=opacity===1;g.add(m);j[i]=m;m.userData.base=mat}
  for(const pr of BONES){const thick=(pr[0]===11&&pr[1]===12)||(pr[0]===23&&pr[1]===24)?.035:pr[0]>=23?.05:.035;
    const m=new THREE.Mesh(new THREE.CylinderGeometry(thick,thick*.85,1,10),mat);m.castShadow=opacity===1;g.add(m);b.push([pr,m])}
  // torso: a quad between shoulders and hips so it reads as a body
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3));tg.setIndex([0,1,2,0,2,3]);
  const torso=new THREE.Mesh(tg,mat);torso.castShadow=opacity===1;g.add(torso);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,1,8),mat);g.add(neck);
  return {g,j,b,torso,neck,mat}}
const UP=new THREE.Vector3(0,1,0),tmp=new THREE.Vector3();
function pose(sk,P){for(const i of JOINTS)sk.j[i].position.copy(P[i]);
  for(const [[a,c],m] of sk.b){tmp.subVectors(P[c],P[a]);const L=tmp.length()||.001;m.position.copy(P[a]).addScaledVector(tmp,.5);m.scale.set(1,L,1);m.quaternion.setFromUnitVectors(UP,tmp.divideScalar(L))}
  const a=sk.torso.geometry.attributes.position;[11,12,24,23].forEach((k,i)=>a.setXYZ(i,P[k].x,P[k].y,P[k].z));a.needsUpdate=true;sk.torso.geometry.computeVertexNormals();sk.torso.geometry.computeBoundingSphere();
  const sh=P[11].clone().add(P[12]).multiplyScalar(.5);tmp.subVectors(P[0],sh);const L=tmp.length()*.6||.001;sk.neck.position.copy(sh).addScaledVector(tmp,.3);sk.neck.scale.set(1,L,1);sk.neck.quaternion.setFromUnitVectors(UP,tmp.normalize())}
const live=makeSkeleton('#7CFC9A',1);
function setReplay(d){
  if(guide.visible)showGuide(false);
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
  clearFocus();rep.faults=d.faults||[];rep.hand=d.hand;rep.loops=0;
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
  $('#replaybar').hidden=false;$('#rb-play').textContent='Pause';const arb=$('#rb-ar');if(arb)arb.hidden=false;$('#rb-scrub').max=Math.round(rep.dur);
  $('#rb-marks').innerHTML=['address','top','impact','finish'].map(k=>`<button data-t="${rep.times[ph[k]]}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('');
  goTo('swing');dirty=true}
function frameAt(t){let i=0;while(i<rep.times.length-1&&rep.times[i+1]<=t)i++;
  const j=Math.min(i+1,rep.frames.length-1),span=(rep.times[j]-rep.times[i])||1,f=Math.min(1,Math.max(0,(t-rep.times[i])/span));
  return rep.frames[i].map((p,k)=>p.clone().lerp(rep.frames[j][k],f))}
function showFrame(){if(!rep.frames)return;
  pose(live,frameAt(rep.t));$('#rb-scrub').value=Math.round(rep.t);dirty=true}
$('#rb-play').onclick=()=>{if(focused){clearFocus();goTo('swing')}rep.playing=!rep.playing;$('#rb-play').textContent=rep.playing?'Pause':'Play'};
$('#rb-speed').onchange=e=>{rep.speed=+e.target.value};
$('#rb-scrub').oninput=e=>{rep.playing=false;$('#rb-play').textContent='Play';rep.t=+e.target.value;showFrame()};
$('#rb-marks').onclick=e=>{const b=e.target.closest('button');if(!b)return;rep.playing=false;$('#rb-play').textContent='Play';rep.t=+b.dataset.t;showFrame()};

// ---------- camera setup guide (where to put the phone) ----------
const guide=new THREE.Group();guide.visible=false;rig.add(guide);
function tag(text,pos,parent,sc=.7,bg='rgba(16,48,31,.9)'){const c=document.createElement('canvas'),x=c.getContext('2d');x.font='600 56px Barlow,sans-serif';
  const w=Math.ceil(x.measureText(text).width)+56;c.width=w;c.height=92;x.font='600 56px Barlow,sans-serif';
  x.fillStyle=bg;x.beginPath();x.roundRect(0,6,w,80,40);x.fill();x.fillStyle='#fff';x.textBaseline='middle';x.fillText(text,28,48);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));sp.renderOrder=12;sp.position.copy(pos);sp.scale.set(sc*w/92,sc,1);parent.add(sp);return sp}
function dashed(a,b,color,parent){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineDashedMaterial({color,dashSize:.12,gapSize:.08}));l.computeLineDistances();parent.add(l);return l}
// a right-handed golfer at address, facing +x, ball at the origin, target toward -z
const ADDR={0:[-.5,1.6,0],11:[-.62,1.38,-.2],12:[-.62,1.38,.2],13:[-.55,1.02,-.13],14:[-.55,1.02,.12],15:[-.46,.74,-.05],16:[-.46,.74,-.03],
  23:[-.92,.92,-.15],24:[-.92,.92,.15],25:[-.8,.48,-.22],26:[-.8,.48,.22],27:[-.85,.06,-.25],28:[-.85,.06,.25],31:[-.7,.03,-.27],32:[-.7,.03,.27]};
function buildGuide(view,hand){
  guide.clear();const mir=hand==='left'?-1:1,P=k=>V(ADDR[k][0]*mir,ADDR[k][1],ADDR[k][2]);
  const pts=[];for(let i=0;i<33;i++)pts.push(ADDR[i]?P(i):V(0,0,0));
  const sk=makeSkeleton('#ffffff',.6);pose(sk,pts);guide.add(sk.g);
  const club=new THREE.Line(new THREE.BufferGeometry().setFromPoints([P(15),V(0,.03,0)]),new THREE.LineBasicMaterial({color:'#dddddd'}));guide.add(club);
  // where the phone goes
  const H=1.0,center=V(-.68*mir,1.0,0);
  const phone=view==='face'?V(2.3*mir,H,0):V(-.45*mir,H,3.05);
  const look=view==='face'?center:V(-.45*mir,.95,-4);
  const f=look.clone().sub(phone).normalize(),r=new THREE.Vector3().crossVectors(f,V(0,1,0)).normalize(),u=new THREE.Vector3().crossVectors(r,f);
  // tripod
  const legM=M('#2b2b2b');for(let i=0;i<3;i++){const a=i*2.094+.5,foot=V(phone.x+Math.cos(a)*.32,0,phone.z+Math.sin(a)*.32),top=V(phone.x,H-.1,phone.z),d=top.clone().sub(foot);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,d.length(),6),legM);m.position.copy(foot).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=true;guide.add(m)}
  const ph=new THREE.Mesh(new THREE.BoxGeometry(.078,.16,.009),M('#111111',{roughness:.3}));ph.position.copy(phone);
  ph.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r,u,f.clone().negate()));ph.castShadow=true;guide.add(ph);
  const lens=new THREE.Mesh(new THREE.CircleGeometry(.012,16),M('#4db8ff',{emissive:'#4db8ff',emissiveIntensity:.8}));lens.position.copy(phone).addScaledVector(f,.006).addScaledVector(u,.06);lens.quaternion.copy(ph.quaternion);lens.rotateY(Math.PI);guide.add(lens);
  // what the phone sees: a portrait frame around the whole golfer and club
  const dist=phone.distanceTo(look.clone().lerp(center,view==='face'?1:0)),fc=view==='face'?center:phone.clone().addScaledVector(f,3.05),fw=1.55,fh=2.6;
  const C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>fc.clone().addScaledVector(r,a*fw/2).addScaledVector(u,b*fh/2));
  const fm=new THREE.LineBasicMaterial({color:'#4db8ff',transparent:true,opacity:.9});
  guide.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(C),fm));
  for(const c of C)guide.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([phone,c]),new THREE.LineBasicMaterial({color:'#4db8ff',transparent:true,opacity:.45})));
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(fw,fh),new THREE.MeshBasicMaterial({color:'#4db8ff',transparent:true,opacity:.08,side:THREE.DoubleSide,depthWrite:false}));
  pl.position.copy(fc);pl.quaternion.copy(ph.quaternion);guide.add(pl);
  // distance and height markers
  const feet=V(-.85*mir,.02,0),base=V(phone.x,.02,phone.z);
  dashed(base,view==='face'?feet:V(-.45*mir,.02,0),'#ffd34d',guide);
  tag('≈ 10 ft (3 m)',base.clone().lerp(view==='face'?feet:V(-.45*mir,0,0),.5).setY(.35),guide,.15,'rgba(120,90,0,.9)');
  dashed(V(phone.x+.05,0,phone.z),V(phone.x+.05,H,phone.z),'#ffd34d',guide);
  tag('Lens at hand height ≈ 3 ft (1 m)',V(phone.x,H+.22,phone.z),guide,.14,'rgba(120,90,0,.9)');
  tag(view==='face'?'Face-on: square to your chest':'Down-the-line: behind your hands',V(phone.x,H+.45,phone.z),guide,.17);
  tag('Whole body + club in frame',fc.clone().addScaledVector(u,fh/2+.18),guide,.14,'rgba(20,90,140,.9)');
  tag('Ball',V(0,.2,0),guide,.11);
  if(view==='dtl'){dashed(V(-.45*mir,.03,4),V(-.45*mir,.03,-6),'#ffffff',guide);tag('Target line',V(-.45*mir,.25,-2.2),guide,.13)}
  // camera view that shows golfer and phone together
  ST.setup=view==='face'?{p:[.9*mir,2.3,-4.6],t:[.7*mir,.9,0]}:{p:[3.3*mir,2.4,-3.4],t:[-.3*mir,.9,1.3]};
  dirty=true}
function showGuide(on){
  if(on){buildGuide($('#s-view').value,$('#s-hand').value);guide.visible=true;rep.group.visible=false;$('#replaybar').hidden=true;goTo('setup')}
  else{guide.visible=false;rep.group.visible=true;if(cur==='setup')goTo('swing');if(rep.frames&&cur==='swing')$('#replaybar').hidden=false}
  const b=$('#s-guidebtn');if(b)b.textContent=on?'Hide camera setup':'Show me where to put the phone';dirty=true}
document.addEventListener('camguide',()=>showGuide(!guide.visible));
for(const id of ['#s-view','#s-hand'])$(id).addEventListener('change',()=>{if(guide.visible){buildGuide($('#s-view').value,$('#s-hand').value);goTo('setup')}});


// ---------- coach focus: zoom to the fault on your avatar ----------
// where = which view shows it best: 'face' looks from in front (+x), 'dtl' from behind the hands (+z)
const FOCUS={sway:{ph:'top',j:[0],arrow:0,where:'face'},lift:{ph:'impact',j:[0],arrow:0,where:'face'},lunge:{ph:'impact',j:[0],arrow:0,where:'dtl'},
  hangback:{ph:'impact',j:[23,24],arrow:'hip',where:'face'},finish:{ph:'finish',j:[23,24,27,28],arrow:'hip',where:'face'},
  turn:{ph:'top',j:[11,12],where:'face'},arm:{ph:'top',j:'leadArm',where:'face'},ee:{ph:'impact',j:[23,24],arrow:'hip',wall:true,where:'dtl'},
  posture:{ph:'impact',j:[0,11,12,23,24],wall:true,where:'dtl'},ott:{ph:'mid',j:[15,16],path:true,where:'dtl'},stuck:{ph:'mid',j:[15,16],path:true,where:'dtl'}};
const hiMat=new THREE.MeshStandardMaterial({color:'#ff3b2f',emissive:'#ff3b2f',emissiveIntensity:.6,roughness:.4});
const focusG=new THREE.Group();rig.add(focusG);let focused=null;
function clearFocus(){focusG.clear();for(const i of JOINTS){const m=live.j[i];m.material=m.userData.base;m.scale.setScalar(1)}focused=null;$('#coachcap').hidden=true;dirty=true}
function mid(P,ks){const v=V(0,0,0);ks.forEach(k=>v.add(P[k]));return v.multiplyScalar(1/ks.length)}
function focusFault(f){
  if(!rep.frames||!f)return;clearFocus();const cfg=FOCUS[f.id];if(!cfg)return;focused=f;
  rep.playing=false;$('#rb-play').textContent='Play';
  const ph=rep.ph,idx=cfg.ph==='mid'?Math.round((ph.top+ph.impact)/2):ph[cfg.ph];rep.t=rep.times[idx];showFrame();
  const P=rep.frames[idx],A=rep.frames[ph.address],lead=rep.hand==='left'?[12,14,16]:[11,13,15];
  const js=cfg.j==='leadArm'?lead:cfg.j;
  for(const i of js){const m=live.j[i];m.material=hiMat;m.scale.setScalar(1.7)}
  const c=mid(P,js),c0=mid(A,js);
  if(cfg.arrow!==undefined){const d=c.clone().sub(c0);d.y=cfg.where==='face'&&f.id!=='lift'?0:d.y;const L=d.length();
    if(L>.02)focusG.add(new THREE.ArrowHelper(d.clone().normalize(),c0,L,0xffd34d,Math.min(.12,L*.5),Math.min(.07,L*.3)));
    const ring=new THREE.Mesh(new THREE.TorusGeometry(js.includes(0)?.13:.09,.008,8,32),new THREE.MeshBasicMaterial({color:'#ffd34d'}));ring.position.copy(c0);ring.lookAt(c0.clone().add(cfg.where==='face'?V(1,0,0):V(0,0,1)));focusG.add(ring)}
  if(cfg.wall){const hb=mid(A,[23,24]),back=hb.x-.12;const w=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.3),new THREE.MeshBasicMaterial({color:'#ffd34d',transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));
    w.position.set(back,.85,hb.z);w.rotation.y=Math.PI/2;focusG.add(w);
    const e=new THREE.LineSegments(new THREE.EdgesGeometry(w.geometry),new THREE.LineBasicMaterial({color:'#ffd34d'}));e.position.copy(w.position);e.rotation.copy(w.rotation);focusG.add(e)}
  if(cfg.path){const hp=i=>rep.frames[i][15].clone().add(rep.frames[i][16]).multiplyScalar(.5);
    const back=[],down=[];for(let i=ph.address;i<=ph.top;i++)back.push(hp(i));for(let i=ph.top;i<=ph.impact;i++)down.push(hp(i));
    const tube=(pts,col)=>pts.length>1&&focusG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,.012,6),new THREE.MeshBasicMaterial({color:col})));
    tube(back,'#ffffff');tube(down,'#ff3b2f')}
  // fly in close to the body part
  const off=cfg.where==='face'?V(2.7,.35,-.5):V(.6,.45,2.9);
  const wc=c.clone().add(rig.position);ST.focus={p:wc.clone().add(off).toArray(),t:wc.toArray()};goTo('focus');
  const cap=$('#coachcap');cap.querySelector('b').textContent=f.title;cap.querySelector('span').textContent=f.fix;
  cap.querySelector('i').textContent={address:'At address',top:'At the top',impact:'At impact',finish:'At the finish',mid:'Halfway down'}[cfg.ph]+(cfg.arrow!==undefined?' · yellow ring = where it started, arrow = how far it moved':cfg.wall?' · yellow wall = where your hips started':cfg.path?' · white = backswing path, red = downswing path':'');
  cap.hidden=false;if(!cardsMode()&&innerWidth<=860){$('#panel').classList.add('min');setTimeout(layout,420)}dirty=true}
document.addEventListener('coachfocus',e=>{const f=(rep.faults||[]).find(x=>x.id===e.detail);if(f)focusFault(f)});
const unMin=()=>$('#panel').classList.remove('min');
$('#cc-replay').onclick=()=>{clearFocus();unMin();rep.t=rep.times[rep.ph.address];rep.playing=true;$('#rb-play').textContent='Pause';goTo('swing')};
$('#cc-close').onclick=()=>{clearFocus();unMin();goTo('swing')};
// ---------- wiring ----------
document.addEventListener('tab',e=>{if(focused)clearFocus();if(guide.visible&&e.detail!=='swing'){guide.visible=false;rep.group.visible=true;const b=$('#s-guidebtn');if(b)b.textContent='Show me where to put the phone'}goTo(e.detail==='shots'?(ST.real&&realTag?'real':'fix'):e.detail);$('#replaybar').hidden=!(e.detail==='swing'&&rep.frames)});
document.addEventListener('miss',e=>{if(cur==='fix'||cur==='green')playShot(e.detail);else shotQueued=e.detail});
let shotQueued=null;
document.addEventListener('round',e=>drawBoard(e.detail));
document.addEventListener('swing3d',e=>setReplay(e.detail));
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();let down=null;
canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
canvas.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
  const r=canvas.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ptr,camera);
  const hit=ray.intersectObjects(labels)[0];if(hit&&window.GC)window.GC.tab(hit.object.userData.tab)});

function frame(now){
  requestAnimationFrame(frame);
  if(fly){const k=Math.min(1,(now-fly.t0)/fly.dur),e=ease(k);camera.position.lerpVectors(fly.from.p,fly.to.p,e);controls.target.lerpVectors(fly.from.t,fly.to.t,e);
    if(k>=1){fly=null;controls.enabled=true;if(shotQueued&&cur==='fix'){const s=shotQueued;shotQueued=null;playShot(s)}}dirty=true}
  if(shot){stepShot(now);dirty=true}
  if(rep.playing&&rep.frames){rep.t+=16.7*rep.speed;const end=rep.times[rep.ph.finish]+400;if(rep.t>end){rep.t=rep.times[rep.ph.address];rep.loops++;const main=(rep.faults||[]).find(f=>!f.minor);if(rep.loops===1&&main&&FOCUS[main.id]&&cur==='swing'){focusFault(main);return}}showFrame()}
  if(controls.update())dirty=true;
  if(dirty&&!paused){renderer.render(scene,camera);dirty=false}
}
layout();
const startTab=(location.hash.slice(1)||'fix');cur=['fix','swing','plan','round'].includes(startTab)?startTab:'fix';
const courseSel=$('#course');
let course='generic';try{course=localStorage.getItem('gc-course')||'generic'}catch(e){}
{const isel=$('#imagery');if(isel)isel.onchange=()=>{imageryPref=isel.value;try{localStorage.setItem('gc-imagery',imageryPref)}catch(e){}setSite('valley-oaks')}}
if(courseSel){courseSel.value=course;courseSel.onchange=async()=>{try{localStorage.setItem('gc-course',courseSel.value)}catch(e){}const back=cur;await setSite(courseSel.value);goTo('aerial',true);setTimeout(()=>goTo(back),2200)}}
requestAnimationFrame(frame);
// ---------- hand-off to AR: a self-contained avatar of the current swing ----------
function avatarForAR(){
  if(!rep.frames)return null;const ph=rep.ph,g=new THREE.Group();
  const sk=makeSkeleton('#7CFC9A',1),gh=makeSkeleton('#ffffff',.3);pose(gh,rep.frames[ph.address]);g.add(sk.g,gh.g);
  const hands=fr=>fr[15].clone().add(fr[16]).multiplyScalar(.5),hp=rep.frames.slice(ph.address,ph.finish+1).map(hands),cols=[];
  hp.forEach((_,k)=>cols.push(...(k<=ph.top-ph.address?[1,1,1]:k<=ph.impact-ph.address?[.88,.25,.17]:[1,.83,.3])));
  const lg=new THREE.BufferGeometry().setFromPoints(hp);lg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.add(new THREE.Line(lg,new THREE.LineBasicMaterial({vertexColors:true})));
  const b=new THREE.Mesh(new THREE.SphereGeometry(.0214*2.2,20,14),M('#ffffff',{roughness:.4}));b.position.set(0,.047,0);g.add(b);
  const mat=new THREE.Mesh(new THREE.BoxGeometry(1.5,.012,1.5),M('#2f6e3c'));mat.position.set(-.35,.006,0);mat.receiveShadow=true;g.add(mat);
  let info=null;
  if(focused&&FOCUS[focused.id]){const cfg=FOCUS[focused.id],lead=rep.hand==='left'?[12,14,16]:[11,13,15],js=cfg.j==='leadArm'?lead:cfg.j;
    for(const i of js){sk.j[i].material=hiMat;sk.j[i].scale.setScalar(1.7)}info={title:focused.title,fix:focused.fix,phase:cfg.ph}}
  const t0=rep.times[ph.address],t1=rep.times[ph.finish]+400,span=t1-t0+900;
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  return {group:g,info,update:(ms,speed)=>{const t=t0+((ms*speed)%span);pose(sk,frameAt(Math.min(t,t1)))},
    freezeAt:(name)=>{const i=name==='mid'?Math.round((ph.top+ph.impact)/2):ph[name];pose(sk,rep.frames[i])}}}
let paused=false;
window.World={avatarForAR,pause:(v)=>{paused=v;dirty=true},playShot,goTo,setSite,view:(p,t)=>{camera.position.set(...p);controls.target.set(...t);controls.update();dirty=true}};
setSite(course).then(()=>{
  if(window.GC&&window.GC.round)window.GC.round();
  if(window.GC){const m=window.GC.M.find(x=>x.id===window.GC.store.get('miss','slice'));if(m&&cur==='fix')playShot(m)}
});

{const sel=$('#s-bay');if(sel)sel.addEventListener('change',()=>{if(!site)return;const n=+sel.value;try{localStorage.setItem('gc-bay-'+site.key,n)}catch(e){}
  bx=site.bays.x0+(n-.5)*site.bays.pitch;rig.position.x=bx;labels[0].position.x=bx;goTo(cur==='fix'||cur==='setup'?cur:'swing');dirty=true})}
