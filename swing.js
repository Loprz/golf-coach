import {PoseLandmarker,FilesetResolver} from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/vision_bundle.mjs';
import {analyze,points,visible,side,L,missing} from './analysis.js';
import * as phys from './shotphys.js';
import * as weather from './weather.js';

const $=s=>document.querySelector(s);
const GC=window.GC;
const esc=GC.esc,store=GC.store;
const video=$('#s-video'),ov=$('#s-overlay'),octx=ov.getContext('2d');
const status=t=>{$('#s-status').textContent=t};
const SNAP_W=360,BUF_MS=6000;
let landmarker=null,stream=null,running=false,buf=[],state='idle',tUp=0,tDown=0,coolUntil=0,swings=0,last=null;
const opt=()=>({view:$('#s-view').value,hand:$('#s-hand').value,handheld:$('#s-hold').value==='hand'});

for(const id of ['s-view','s-hand','s-cam','s-voice','s-hold'])try{const v=store.get(id,null);if(v!==null){const el=$('#'+id);el.type==='checkbox'?el.checked=v:el.value=v}}catch(e){}
for(const id of ['s-view','s-hand','s-cam','s-voice','s-hold'])$('#'+id).addEventListener('change',e=>{store.set(id,e.target.type==='checkbox'?e.target.checked:e.target.value);guide()});
function guide(){
  const hand=$('#s-hold').value==='hand';
  $('#s-guide').textContent=(hand
    ?'Hand-held: hold the phone in both hands at chest height, elbows tucked, about 10 ft away. Keep it still and keep the golfer\'s feet in the shot: the app measures from the feet. '
    :'')+($('#s-view').value==='face'
    ?'Face-on: phone at hand height, about 10 ft in front of you, square to your chest. Ball in the middle of the frame, whole body and club visible.'
    :'Down-the-line: phone at hand height, about 10 ft behind your hands, pointing down the target line. Whole body and club visible.');
}
guide();

async function loadModel(){
  if(landmarker)return landmarker;
  status('Loading pose model (first time takes a few seconds)…');
  const vision=await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm');
  // phones get the lite model: a third of the download and faster per frame
  const phone=/iPhone|iPad|Android/i.test(navigator.userAgent),variant=phone?'pose_landmarker_lite':'pose_landmarker_full';
  const base=`https://storage.googleapis.com/mediapipe-models/pose_landmarker/${variant}/float16/1/${variant}.task`;
  const mk=delegate=>PoseLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:base,delegate},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.5,minTrackingConfidence:.5});
  try{landmarker=await mk('GPU')}catch(e){landmarker=await mk('CPU')}
  return landmarker;
}

const pool=[];
function snap(src,w,h){
  const c=pool.pop()||document.createElement('canvas');
  c.width=SNAP_W;c.height=Math.round(SNAP_W*h/w);c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c;
}
function pushFrame(f){buf.push(f);const cut=f.t-BUF_MS;while(buf.length&&buf[0].t<cut){const o=buf.shift();if(!o.keep)pool.push(o.img)}}

const BONES=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
function skeleton(ctx,lm,W,H,col='#fff'){
  ctx.lineWidth=Math.max(2,W/180);ctx.strokeStyle=col;ctx.fillStyle=col;
  for(const [a,b] of BONES){ctx.beginPath();ctx.moveTo(lm[a].x*W,lm[a].y*H);ctx.lineTo(lm[b].x*W,lm[b].y*H);ctx.stroke()}
  for(const i of [0,11,12,13,14,15,16,23,24,25,26,27,28]){ctx.beginPath();ctx.arc(lm[i].x*W,lm[i].y*H,ctx.lineWidth*1.4,0,7);ctx.fill()}
}

// ----- live camera -----
async function startCam(){
  try{
    await loadModel();
    stopCam();
    const front=$('#s-cam').value==='user';
    stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:front?'user':'environment',width:{ideal:1280},height:{ideal:720},frameRate:{ideal:60}}});
    video.srcObject=stream;video.classList.toggle('mirror',front);ov.classList.toggle('mirror',front);
    await video.play();running=true;buf=[];state='idle';document.body.classList.add('cam-on');$('#panel').classList.remove('min');setTimeout(()=>{try{$('.stage').scrollIntoView({block:'start',behavior:'smooth'})}catch(e){}},120);
    $('#s-start').textContent='Stop camera';
    status('Step into frame: whole body and club visible.');
    loop();
  }catch(e){status(e.name==='NotAllowedError'?'Camera permission was denied. Allow camera access for this site and try again.':'Could not start the camera: '+e.message)}
}
function stopCam(){running=false;document.body.classList.remove('cam-on');$('.stage').classList.remove('on');if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}$('#s-start').textContent='Start camera'}
$('#s-start').onclick=()=>{unlockAudio();if(!running&&voiceOn())say('Camera starting. I will tell you when I can see all of you.',{now:true})};
$('#s-start').addEventListener('click',()=>running?(stopCam(),status('Camera stopped.')):startCam());
document.addEventListener('tab',e=>{if(e.detail!=='swing'&&running){stopCam();status('Camera stopped.')}});
document.addEventListener('arstart',()=>{if(running){stopCam();status('Camera stopped for AR.')}});

let lastTs=0;
function loop(){
  if(!running)return;
  const next=()=>video.requestVideoFrameCallback?video.requestVideoFrameCallback(loop):requestAnimationFrame(loop);
  const W=video.videoWidth,H=video.videoHeight;if(!W){next();return}
  let ts=performance.now();if(ts<=lastTs)ts=lastTs+1;lastTs=ts;
  const r=landmarker.detectForVideo(video,ts);const lm=r.landmarks&&r.landmarks[0],wl=r.worldLandmarks&&r.worldLandmarks[0];
  if(ov.width!==W){ov.width=W;ov.height=H}
  octx.clearRect(0,0,W,H);
  if(lm){
    skeleton(octx,lm,W,H,visible(lm)?'#7CFC9A':'#ffcc33');
    pushFrame({t:ts,lm,wl,img:snap(video,W,H)});
    detect(lm,ts,W/H);
  }else if(state==='idle')status('Step into frame: whole body and club visible.');
  next();
}
// ----- voice: talk the golfer into frame so they never need to look at the phone -----
let actx=null,lastSaid='',lastSaidAt=0,pending='',pendingSince=0,readySaid=false;
const voiceOn=()=>$('#s-voice').checked;
function unlockAudio(){ // iOS only allows sound after a tap, so prime both on the Start tap
  try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume()}catch(e){}
  try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}
function beep(f=880,ms=140,n=2){if(!actx||!voiceOn())return;
  for(let i=0;i<n;i++){const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*(ms/1000+.08);
    o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+ms/1000);
    o.connect(g).connect(actx.destination);o.start(t);o.stop(t+ms/1000+.02)}}
function say(text,{now=false,again=6000}={}){
  if(!voiceOn()||!text)return;const t=performance.now();
  if(!now){ // only speak a cue once it has held for a moment, and don't nag
    if(text!==pending){pending=text;pendingSince=t;return}
    if(t-pendingSince<1200)return;
    if(text===lastSaid&&t-lastSaidAt<again)return;}
  lastSaid=text;lastSaidAt=t;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=1.05;speechSynthesis.speak(u)}catch(e){}}
// where the golfer is in the picture: left/right (from the camera's view) and how much of the frame they fill
function framing(lm){
  const xs=[0,11,12,23,24,27,28].map(i=>lm[i].x),cx=(Math.min(...xs)+Math.max(...xs))/2;
  const top=Math.min(lm[0].y,lm[15].y,lm[16].y)-.06,bot=Math.max(lm[27].y,lm[28].y),h=bot-top;
  if(cx<.28)return 'Step to your left.';      // camera faces you, so image-left is your right
  if(cx>.72)return 'Step to your right.';
  if(h>.95||top<0)return 'Step back a little.';
  if(h<.38)return 'Come a bit closer.';
  return ''}
const SAY={head:'your head',shoulders:'your shoulders',hands:'your hands',hips:'your hips',feet:'your feet'};
const FIX={head:'Tilt the phone up or step back.',feet:'Tilt the phone down or step back.',hands:'Step back so your hands stay in the shot.',shoulders:'Step back.',hips:'Step back.'};
let lostSince=0;
function detect(lm,ts,k){
  if(ts<coolUntil)return;
  const p=points(lm),T=Math.hypot((p.sh.x-p.hip.x)*k,p.sh.y-p.hip.y);
  if(state==='idle'||state==='cool'){
    state='idle';
    const miss=missing(lm,.5).filter(m=>m!=='feet'||$('#s-hold').value==='hand');
    if(miss.length){const m=`Can't see ${miss.map(m=>SAY[m]).join(', ').replace(/, ([^,]*)$/,' and $1')}. ${FIX[miss[0]]}`;status(m);say(m);readySaid=false;return}
    const fr=framing(lm);if(fr){status(fr);say(fr);readySaid=false;return}
    status('Ready. Make a full swing.');
    if(!readySaid){if(pending!=='ready'){pending='ready';pendingSince=ts}else if(ts-pendingSince>1000){readySaid=true;beep(988,120,2);setTimeout(()=>say('Ready. Swing when you like.',{now:true}),380)}}
    if(p.hands.y<p.sh.y){state='up';tUp=ts}return}
  // mid-swing: hands blur at speed, so don't give up on a few bad frames
  if(!visible(lm,.25)){if(!lostSince)lostSince=ts;if(ts-lostSince>1500){state='idle';lostSince=0}return}
  lostSince=0;
  if(state==='up'){if(p.hands.y>p.hip.y-0.15*T){state='down';tDown=ts}else if(ts-tUp>4000)state='idle'}
  else if(state==='down'&&ts-tDown>900){
    const frames=buf.filter(f=>f.t>=tUp-2500);state='cool';coolUntil=ts+2500;
    status('Swing captured. Analyzing…');beep(660,90,1);readySaid=false;
    finish(frames,k,'live');
  }
}

// ----- uploaded clip -----
$('#s-file').addEventListener('change',async e=>{$('.stage').classList.add('on');
  const file=e.target.files[0];if(!file)return;
  stopCam();
  try{await loadModel()}catch(err){status('Could not load the pose model: '+err.message);return}
  const url=URL.createObjectURL(file);const v=document.createElement('video');v.muted=true;v.playsInline=true;v.src=url;v.preload="auto";
  await new Promise((res,rej)=>{v.onloadedmetadata=res;v.onerror=()=>rej(new Error('unsupported video'))}).catch(err=>{status('Could not open that video.');throw err});
  await v.play().catch(()=>{});v.pause();
  const dur=Math.min(v.duration||0,12),step=1/30,W=v.videoWidth,H=v.videoHeight,frames=[];
  video.srcObject=null;video.src=url;video.classList.remove('mirror');ov.classList.remove('mirror');
  ov.width=W;ov.height=H;
  for(let t=0;t<dur;t+=step){
    await new Promise(r=>{v.onseeked=r;v.currentTime=t});
    let ts=performance.now();if(ts<=lastTs)ts=lastTs+1;lastTs=ts;
    const r=landmarker.detectForVideo(v,ts),lm=r.landmarks&&r.landmarks[0],wl=r.worldLandmarks&&r.worldLandmarks[0];
    if(lm)frames.push({t:t*1000,lm,wl,img:snap(v,W,H)});
    status(`Reading clip… ${Math.round(t/dur*100)}%`);
  }
  e.target.value='';
  if(!frames.length){status('No golfer found in that clip. Make sure your whole body is visible.');return}
  finish(frames,W/H,'clip');
});

// ----- results -----
const KEYS=[['address','Address'],['top','Top'],['impact','Impact'],['finish','Finish']];
document.addEventListener('gc:test-finish',e=>finish(e.detail.frames,e.detail.k,'upload'));
function finish(frames,k,src){
  const o=opt(),res=analyze(frames,{...o,k});
  if(!res.ok){status(res.reason);return}
  frames.forEach(f=>f.keep=true);
  swings++;last={frames,res,k,o,when:Date.now()};
  status(`Swing ${swings} analyzed.${src==='live'?' Make another swing any time.':''}`);
  drawKeys(frames,res,k,o);report(res,o);
  if($('#s-voice').checked)setTimeout(()=>speak(res),700);
  $('#s-results').hidden=false;
  if(src!=='live'){$('#panel').classList.remove('min');setTimeout(()=>{try{$('#s-results').scrollIntoView({block:'start',behavior:'smooth'})}catch(e){}},150)}
  document.dispatchEvent(new CustomEvent('swing3d',{detail:{frames,ph:res.ph,hand:o.hand,faults:res.faults}}));
}
function drawKeys(frames,res,k,o){
  const S=side(o.hand),ph=res.ph,A=frames[ph.address].lm,path=frames.slice(ph.address,ph.finish+1).map(f=>points(f.lm).hands);
  const topRel=ph.top-ph.address,impRel=ph.impact-ph.address;
  $('#s-keys').innerHTML=KEYS.map(([id,n])=>`<figure><canvas id="k-${id}"></canvas><figcaption>${n}</figcaption></figure>`).join('');
  for(const [id] of KEYS){
    const f=frames[ph[id]],c=$('#k-'+id),img=f.img,W=img.width,H=img.height;c.width=W;c.height=H;
    const x=c.getContext('2d');x.drawImage(img,0,0);
    const ap=points(A);x.setLineDash([6,5]);x.lineWidth=2;
    // address references: head circle and hip line
    x.strokeStyle='rgba(255,255,255,.85)';x.beginPath();x.arc(ap.nose.x*W,ap.nose.y*H,W*.05,0,7);x.stroke();
    x.beginPath();x.moveTo(ap.hip.x*W,ap.hip.y*H-H*.25);x.lineTo(ap.hip.x*W,ap.hip.y*H+H*.2);x.stroke();x.setLineDash([]);
    // hand path: backswing white, downswing red, follow-through yellow
    const segs=[[0,topRel,'#ffffff'],[topRel,impRel,'#e0412b'],[impRel,path.length-1,'#ffd34d']];
    x.lineWidth=3;for(const [s,e,col] of segs){x.strokeStyle=col;x.beginPath();for(let i=s;i<=e;i++){const p=path[i];i===s?x.moveTo(p.x*W,p.y*H):x.lineTo(p.x*W,p.y*H)}x.stroke()}
    skeleton(x,f.lm,W,H,'rgba(124,252,154,.9)');
    const p=points(f.lm);x.strokeStyle='#4db8ff';x.lineWidth=3;x.beginPath();x.moveTo(p.hip.x*W,p.hip.y*H);x.lineTo(p.sh.x*W,p.sh.y*H);x.stroke();
  }
}
const NICE={headSway:'Head sway (backswing)',hipSway:'Hip sway (backswing)',hipShift:'Hip shift to target (impact)',finishBalance:'Finish over lead foot (0–1)',shoulderWidthAtTop:'Shoulder width at top vs address',leadArmAtTop:'Lead arm angle at top (°)',headLift:'Head rise by impact',earlyExtension:'Hips toward ball (impact)',spineAddress:'Spine bend at address (°)',spineImpact:'Spine bend at impact (°)',postureLoss:'Posture lost (°)',headToBall:'Head toward ball (impact)',pathDiff:'Downswing hands outside backswing',downswingFrames:'Frames in downswing',shoulderTurn:'Shoulder turn at top (°, 3D)',hipTurn:'Hip turn at top (°, 3D)',xFactor:'X-factor: shoulders minus hips (°, 3D)'};
function report(res,o){
  const main=res.faults.find(f=>!f.minor)||res.faults[0];
  const M=GC.M,drill=main&&M.find(m=>m.id===main.miss);
  $('#s-report').innerHTML=
   (res.warn?`<p class="note">${esc(res.warn)}</p>`:'')+
   (main?`<h2>${esc(main.title)}</h2><p>${esc(main.why)}</p><div class="fix"><b>Your one fix</b>${esc(main.fix)}</div>`
        :`<h2>No big faults found from this angle</h2><p>Nice. Check the other angle to be sure.</p>`)+
   (res.faults.length>1?`<div class="lab">Also noticed (tap to see it in 3D)</div><ul>${res.faults.filter(f=>f!==main).map(f=>`<li><button class="linkbtn" data-focus="${esc(f.id)}">${esc(f.title)}</button></li>`).join('')}</ul>`:'')+
   (res.good.length?`<div class="lab">Looking good</div><ul>${res.good.map(g=>`<li>${esc(g)}</li>`).join('')}</ul>`:'')+
   (res.m.shoulderTurn!=null?`<div class="lab">Body turn at the top</div><p>Shoulders ${esc(res.m.shoulderTurn)}°, hips ${esc(res.m.hipTurn)}°, so an X-factor of ${esc(res.m.xFactor)}°. <span class="note">A 3D estimate from one camera: best for comparing your own swings over time.</span></p>`:'')+
   `<div class="fix"><b>Next camera angle: ${res.next.view==='dtl'?'down-the-line':'face-on'}</b>${esc(res.next.why)}</div>`+
   `<div class="row">${main?`<button class="btn" id="s-show3d">Show me on my swing</button>`:''}${drill?`<button class="btn alt" id="s-drills">Drills for this</button>`:''}<button class="btn alt" id="s-switch">Switch to ${res.next.view==='dtl'?'down-the-line':'face-on'}</button><button class="btn alt" id="s-log">Log this swing</button></div>`+
   `<details style="margin-top:14px"><summary>Measurements</summary><table class="m">${Object.entries(res.m).map(([k,v])=>`<tr><td>${esc(NICE[k]||k)}</td><td>${esc(v)}</td></tr>`).join('')}</table><p class="note">Distances are in torso-lengths (shoulders to hips). Turn angles come from the 3D pose estimate. All from one camera, so treat them as estimates.</p></details>`;
  // in Cards mode the 3D view is the card at the top of the tab, so bring it on screen
  const show3d=id=>{document.dispatchEvent(new CustomEvent('coachfocus',{detail:id}));
    if(document.body.classList.contains('mode-cards')){const h=$('#swing .hero3d');if(h)h.scrollIntoView({block:'start',behavior:'smooth'})}};
  if(main)$('#s-show3d').onclick=()=>show3d(main.id);
  $('#s-report').querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>show3d(b.dataset.focus));
  if(drill)$('#s-drills').onclick=()=>{GC.show(drill.id);GC.tab('fix')};
  $('#s-switch').onclick=()=>{$('#s-view').value=res.next.view;store.set('s-view',res.next.view);guide();status(`Switched to ${res.next.view==='dtl'?'down-the-line':'face-on'}. Move the phone, then swing.`)};
  $('#s-log').onclick=()=>{GC.addLog(main?main.miss:'general',`Swing check (${o.view==='face'?'face-on':'down-the-line'}): ${main?main.title:'no big faults'}.`);$('#s-log').textContent='Logged'};
  $('#s-ai-out').textContent='';
}
function speak(res){
  try{const main=res.faults.find(f=>!f.minor)||res.faults[0];const u=new SpeechSynthesisUtterance(main?`${main.title}. ${main.fix}`:'Solid swing from this angle.');speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}
}

// ----- optional Claude coaching (user's own API key, stored only in this browser) -----
$('#s-key').value=store.get('apikey','');
$('#s-key').addEventListener('change',e=>store.set('apikey',e.target.value.trim()));
$('#s-forget').onclick=()=>{store.set('apikey','');$('#s-key').value='';$('#s-ai-out').textContent='Key removed from this browser.'};
$('#s-ai').onclick=async()=>{
  const key=$('#s-key').value.trim(),out=$('#s-ai-out');
  if(!last){out.textContent='Analyze a swing first.';return}
  if(!key){out.textContent='Add your Anthropic API key below to use Claude coaching.';return}
  out.textContent='Asking Claude…';
  const imgs=KEYS.map(([id])=>({type:'image',source:{type:'base64',media_type:'image/jpeg',data:$('#k-'+id).toDataURL('image/jpeg',.8).split(',')[1]}}));
  const miss=store.get('miss','');
  const text=`I'm a ${last.o.hand}-handed golfer. Camera angle: ${last.o.view==='face'?'face-on':'down-the-line'}. My usual miss: ${miss||'not set'}.
The 4 images are address, top, impact and finish with pose tracking drawn on: green skeleton, blue spine line, dashed white circle = head position at address, dashed white vertical line = hip position at address, hand path white (backswing), red (downswing), yellow (follow-through).
Measurements (estimates from one camera; distances in torso-lengths, turn angles in degrees): ${JSON.stringify(last.res.m)}
Rule-based faults flagged: ${last.res.faults.map(f=>f.title).join('; ')||'none'}.
As my golf coach: name the ONE priority fault, explain briefly what you see in the frames, give one feel cue and one drill with reps, and tell me which camera angle (face-on or down-the-line) to film next and what you want to check with it. Be honest about what 2D pose tracking can't show (e.g. clubface). Keep it under 180 words, plain text.`;
  try{
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:$('#s-model').value,max_tokens:600,messages:[{role:'user',content:[...imgs,{type:'text',text}]}]})});
    const j=await r.json();
    if(!r.ok){out.textContent='Claude request failed: '+(j.error&&j.error.message||r.status);return}
    const reply=(j.content||[]).filter(c=>c.type==='text').map(c=>c.text).join('\n');
    out.textContent=reply;
    if($('#s-voice').checked)try{speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(reply))}catch(e){}
  }catch(e){out.textContent='Could not reach Claude: '+e.message}
};

// ----- Conditions (Open-Meteo) -----
let wx=null,wxHeading=null;
const course=()=>{try{return localStorage.getItem('gc-course')||'generic'}catch(e){return 'generic'}};
async function loadWx(useGeo){
  const site=weather.SITES[course()],t=$('#wx-text');
  try{
    let lat,lon;
    if(site){lat=site.lat;lon=site.lon;wxHeading=site.heading}
    else if(useGeo){t.textContent='Finding your location…';
      const p=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,no,{maximumAge:600000,timeout:15000}));
      lat=p.coords.latitude;lon=p.coords.longitude;wxHeading=null}
    else{t.textContent='Tap for the weather where you are (uses your location once).';$('#wx-get').textContent='Use my location';return}
    t.textContent='Loading conditions…';
    wx=await weather.current(lat,lon);
    let line=weather.describe(wx,wxHeading)+'.';
    try{await phys.load();const e=phys.airEffect(wx);if(e&&Math.abs(e.yards)>=1)line+=` Today's air ${e.yards>0?'adds':'costs'} about ${Math.round(Math.abs(e.yards))} yd on a ${Math.round(e.base)}-yd 7-iron.`}catch(err){}
    t.textContent=(site?site.name+': ':'')+line;$('#wx-get').textContent='Refresh';
  }catch(err){t.textContent='Could not get conditions: '+(err.message||'location not available');$('#wx-get').textContent='Try again'}
}
$('#wx-get').onclick=()=>loadWx(true);
document.addEventListener('tab',e=>{if(e.detail==='shots'&&!wx)loadWx(false)});
$('#course')&&$('#course').addEventListener('change',()=>{wx=null;setTimeout(()=>loadWx(false),50)});
if(!$('#shots').hidden)loadWx(false);

// ----- Toptracer shot: screenshot -> numbers -> OpenShot record -> 3D flight -----
const TT=['carry','total','speed','launch','height','offline','curve'];
let shots=store.get('shots',[]);
function ttCount(){$('#tt-count').textContent=shots.length?`${shots.length} shot${shots.length>1?'s':''} saved in this browser.`:''}
ttCount();
$('#tt-file').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;const msg=$('#tt-msg'),key=$('#s-key').value.trim();
  if(!key){msg.textContent='Add your Anthropic API key under "Claude coaching setup" to read screenshots, or type the numbers in.';return}
  msg.textContent='Reading the screenshot…';
  const b64=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result.split(',')[1]);fr.readAsDataURL(f)});
  const prompt='This is a screenshot of a Toptracer Range shot (bay screen or app). Return ONLY a JSON object with these keys, using null for anything not shown: club (string), carry_yd, total_yd, ball_speed_mph, launch_deg, height_ft, offline_yd (negative = left, positive = right), curve_yd (negative = left, positive = right). Convert metres to yards and metres to feet if needed. If several shots are shown, use the most recent one.';
  try{
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:$('#s-model').value,max_tokens:300,messages:[{role:'user',content:[{type:'image',source:{type:'base64',media_type:f.type||'image/jpeg',data:b64}},{type:'text',text:prompt}]}]})});
    const j=await r.json();if(!r.ok){msg.textContent='Claude request failed: '+(j.error&&j.error.message||r.status);return}
    const txt=(j.content||[]).map(c=>c.text||'').join(''),m=txt.match(/\{[\s\S]*\}/);if(!m){msg.textContent='Could not find shot numbers in that image.';return}
    const d=JSON.parse(m[0]),map={carry:'carry_yd',total:'total_yd',speed:'ball_speed_mph',launch:'launch_deg',height:'height_ft',offline:'offline_yd',curve:'curve_yd'};
    for(const k of TT){const v=d[map[k]];$('#tt-'+k).value=v==null?'':v}
    if(d.club){const o=[...$('#tt-club').options].find(o=>o.text.toLowerCase().replace(/\s/g,'')===String(d.club).toLowerCase().replace(/\s/g,''));if(o)$('#tt-club').value=o.value}
    msg.textContent='Numbers filled in. Check them, then save.';
  }catch(err){msg.textContent='Could not read the screenshot: '+err.message}
});
function verdict(d,res,hand){
  // what the ball did vs what the camera saw (right-handed view; mirrored for lefties)
  const sgn=hand==='left'?-1:1,curve=(d.curve||0)*sgn,off=(d.offline||0)*sgn,start=off-curve,ids=res?res.faults.map(f=>f.id):[];
  const shape=curve>4?(start<-3?'pull-slice':'slice'):curve<-4?(start>3?'push-hook':'hook'):start>5?'push':start<-5?'pull':'straight';
  const lines={slice:'curved right',pullslice:'started left and curved right',hook:'curved left',pushhook:'started right and curved left',push:'started right and stayed right',pull:'started left and stayed left',straight:'flew fairly straight'};
  let link='';
  if(ids.includes('ott')&&['slice','pull-slice','pull'].includes(shape))link='That matches the over-the-top move the camera caught: an out-to-in path pulls the ball left or puts slice spin on it.';
  else if(ids.includes('stuck')&&['push','hook','push-hook'].includes(shape))link='That matches the hands getting stuck inside: an in-to-out path pushes it right or hooks it left.';
  else if((ids.includes('ee')||ids.includes('posture'))&&['push','slice','hook'].includes(shape))link='Early extension crowds your arms, which often shows up as blocks to the right or flips to the left.';
  else if(ids.includes('hangback')||ids.includes('sway'))link='With your weight hanging back, watch the carry number: thin and fat strikes rob distance first.';
  else if(res&&!res.faults.length)link='The camera saw no big faults, so any curve here is likely clubface. A 2D camera can\'t see the face, so check grip and alignment.';
  else if(res)link='The camera faults and this ball flight don\'t line up clearly. Film the other angle to pin it down.';
  return `The ball ${lines[shape.replace('-','')]}${d.carry?`, ${d.carry} yd carry`:''}. ${link}`;
}
$('#tt-save').onclick=async()=>{
  const n=id=>{const v=parseFloat($('#tt-'+id).value);return isFinite(v)?v:null},d={club:$('#tt-club').value};TT.forEach(k=>d[k]=n(k));
  if(d.carry==null){$('#tt-msg').textContent='Enter at least the carry distance.';return}
  const o=opt(),recent=last&&Date.now()-(last.when||0)<5*60*1000?last:null;
  d.hand=o.hand;
  let f=null;
  if(d.speed>0&&d.launch>0){$('#tt-msg').textContent='Working out the ball flight…';try{await phys.load();f=phys.fit(d,wx)}catch(err){console.warn('ball physics',err)}}
  if(f)d.phys=f;
  const rec={DeviceID:'Toptracer Range (entered)',Units:'Yards',ShotNumber:shots.length+1,APIversion:'1',
    BallData:{Speed:d.speed,VLA:d.launch,HLA:d.carry&&d.offline!=null?+(Math.atan2((d.offline-(d.curve||0))*0.9144,d.carry*0.9144)*180/Math.PI).toFixed(1):null,CarryDistance:d.carry},
    ShotDataOptions:{ContainsBallData:true,ContainsClubData:false},
    'x-toptracer':{club:d.club,total_yd:d.total,height_ft:d.height,offline_yd:d.offline,curve_yd:d.curve},
    'x-golfcoach':{time:new Date().toISOString(),course:(()=>{try{return localStorage.getItem('gc-course')||'generic'}catch(e){return 'generic'}})(),bay:+($('#s-bay').value||0)||null,
      hand:o.hand,view:recent?recent.o.view:null,faults:recent?recent.res.faults.map(f=>f.id):[],
      physics:f?{model:'OpenGolfCoach 0.3.0',estimated:true,backspin_rpm:f.backspin,sidespin_rpm:f.sidespin,total_spin_rpm:f.spin,spin_axis_deg:f.axis,
        shot_name:f.name,apex_ft:Math.round(f.apex),standard_carry_yd:+f.stdCarry.toFixed(1)}:null,
      weather:wx?{time:wx.time,temp_f:Math.round(wx.tempC*9/5+32),humidity:wx.humidity,pressure_hpa:wx.pressureHpa,wind_mph:wx.windMph,wind_from_deg:wx.windFrom,gust_mph:wx.gustMph,
        ...(wxHeading!=null?{headwind_mph:+weather.relative(wx,wxHeading).head.toFixed(1),crosswind_mph:+weather.relative(wx,wxHeading).cross.toFixed(1)}:{})}:null}};
  shots.push(rec);store.set('shots',shots);ttCount();
  const physLine=f?`${f.name?`Ball-flight model: it calls this a ${f.name}, with `:'Ball-flight model: '}about ${(Math.round(f.spin/100)*100).toLocaleString()} rpm of spin (estimated from the flight, Toptracer doesn't measure spin).`+
    (wx?` In 70°F air at sea level it would carry about ${Math.round(f.stdCarry)} yd.`:'')+(f.fitErr>5?` The model could only get within ${Math.round(f.fitErr)} yd of the carry, so double-check the numbers.`:''):
    (d.speed>0&&d.launch>0?'':'Add ball speed and launch angle to get the physics-based flight and shot shape.');
  $('#tt-out').innerHTML=`<div class="fix"><b>${esc(d.club)} · ${esc(d.carry)} yd</b>${esc(verdict(d,recent&&recent.res,o.hand))}${physLine?`<span class="note" style="display:block;margin-top:6px">${esc(physLine)}</span>`:''}</div>`+(recent?'':'<p class="note">No swing from the last 5 minutes to match it with. Record the swing first, then add its shot.</p>');
  $('#tt-msg').textContent='';
  document.dispatchEvent(new CustomEvent('realshot',{detail:d}));
  const hs=$('#h-shot');if(hs){hs.textContent=`${f&&f.name?f.name+' · ':''}${d.carry} yd`;hs.hidden=false}
  if(document.body.classList.contains('mode-cards'))$('#panel').scrollTo({top:0,behavior:'smooth'});
};
$('#tt-copy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(shots,null,2));$('#tt-copy').textContent='Copied'}catch(e){$('#tt-copy').textContent='Copy failed'}setTimeout(()=>$('#tt-copy').textContent='Copy shots as OpenShot JSON',1500)};
