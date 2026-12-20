// Animated "show me" demos for every drill and practice block.
// One small SVG stage, a few scenes (face-on swing, down-the-line, overhead path, chipping, putting,
// range targets), and a spec per drill that picks the scene, the swing and the props.
(function(){
const NS='http://www.w3.org/2000/svg';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,ein=t=>t*t,eout=t=>1-(1-t)*(1-t);
const rad=d=>d*Math.PI/180;
const C={ink:'#e8f0e5',grass:'#2a7d52',grass2:'#1f6b45',sky:'#0b1f17',lime:'#d4f25a',bad:'#ff7a59',ball:'#ffffff',prop:'#ffd34d',mute:'rgba(232,240,229,.45)'};

// ---------- drill specs ----------
// swing: amp = backswing (deg of the lead arm from hanging; 90 = hip/9 o'clock, 165 = full), fin = follow-through
const HALF={amp:95,fin:95},TQ={amp:130,fin:110},FULL={amp:160,fin:165},CHIP={amp:38,fin:38,R:40,cock:.25};
const S={
 'Grip check':{scene:'face',sw:{...TQ,holdFin:1.4},grip:true,steps:['Lead hand on top: look down and see two or three knuckles','Make a smooth swing','Hold the finish for a count of three']},
 'Headcover gate':{scene:'top',path:'gate',steps:['Put a headcover just outside and a little behind the ball','Swing from the inside so the club misses it','Hitting the headcover means you came over the top']},
 'Split-hand release':{scene:'face',sw:HALF,split:true,steps:['Slide your hands about 3 inches apart on the grip','Make half swings','Let the toe of the club turn over past your hands after impact']},
 'Hold-off finish':{scene:'face',sw:{amp:130,fin:95,holdFin:1.2,holdOff:true},steps:['Make a three-quarter swing','Stop at waist height in the follow-through','Clubface points at the sky: the face stayed square, no flip']},
 'Alignment-stick path':{scene:'top',path:'stick',steps:['Lay a stick on the ground pointing slightly left of target','Set up to the ball beside it','Swing the clubhead along the stick through impact']},
 'Feet-together swings':{scene:'face',sw:HALF,together:true,steps:['Stand with your feet touching','Make half to three-quarter swings','Turn your chest through; if you sway or flip, you lose balance']},
 'Ball-position stick':{scene:'top',path:'bpos',steps:['Lay a stick across your toe line, pointing at the ball','Ball just ahead of centre for irons, off the lead heel for driver','Check it before every shot']},
 'Pump drill':{scene:'face',sw:{...FULL,pump:2},steps:['Swing to the top','Pump down to hip height and back up, twice, feeling the lead hip open','On the third time, swing through and hit']},
 'Step-through drill':{scene:'face',sw:TQ,step:true,steps:['Start with your feet together','As the club starts down, step toward the target with your lead foot','Swing through onto that foot']},
 'Aim check':{scene:'top',path:'aim',steps:['Set up to your target','Lay a club along your toes','Step behind the ball: the club should point parallel left of the target']},
 'Two-ball drill':{scene:'top',path:'two',steps:['Put a second ball just outside the one you hit','Hit only the inside ball','Clipping the outside ball means an out-to-in path']},
 'Heel weight rehearsal':{scene:'dtl',sw:HALF,heels:true,steps:['Make slow half swings','Feel your weight in your heels at impact','Moving onto your toes pushes you toward the ball']},
 'Towel drill':{scene:'face',sw:HALF,close:true,towel:true,steps:['Lay a towel about 4 inches behind the ball','Hit the ball without touching the towel','The club bottoms out after the ball, not before']},
 'Line drill':{scene:'face',sw:HALF,close:true,line:true,divot:true,steps:['Draw a line (or lay a tee) across the turf','Swing so the divot starts on the target side of the line','Move your weight forward to move the low point forward']},
 'Lead-foot hold':{scene:'face',sw:HALF,heelUp:true,steps:['Set up with your weight on your lead foot','Lift your trail heel and keep it up','Hit half shots without letting it come down']},
 'Tee-under-ball':{scene:'face',sw:HALF,close:true,tee:true,steps:['Push a tee in until it is flush with the ground','Put the ball on it','Strike down and clip the tee with your iron']},
 'Posture hold':{scene:'dtl',sw:TQ,posture:true,steps:['Set your spine angle at address','Keep it as you swing down','Hold it until the club is past waist height']},
 'Coin under the ball':{scene:'face',sw:HALF,close:true,coin:true,steps:['Picture a coin under the ball (or place one)','Aim to strike the coin, not the ball','That gets the club down to the bottom of the ball']},
 'Half-swing rhythm':{scene:'face',sw:{...HALF,tempo:1.6},count:true,steps:['Swing at half speed','Say "one" going back','Say "two" through, keeping arms soft']},
 'Grip-down chip':{scene:'face',sw:{...CHIP,fwd:true},chip:true,steps:['Grip down the club and lean your weight forward','Rock the shoulders like a putting stroke','A little wrist hinge, then brush the ball forward']},
 'Landing spot ladder':{scene:'chip',ladder:true,steps:['Pick landing spots 1, 2 and 3 paces onto the green','Hit 5 balls to each spot','Watch how far each one rolls out']},
 'Brush drill':{scene:'face',sw:{...CHIP,amp:45,fin:45},close:true,brush:true,steps:['No ball: brush the grass in the same spot','Do it 10 times, watching where it brushes','Then add a ball and brush it the same way']},
 'Finish-length chips':{scene:'face',sw:{...CHIP,amp:40,fin:40},equal:true,chip:true,steps:['Make a short backswing','Follow through just as far','Equal lengths keep the strike crisp']},
 'Fringe drill':{scene:'putt',fringe:true,steps:['Putt from 30 to 40 ft toward the fringe','Try to stop the ball just short of it','Builds feel for long lag putts']},
 // practice blocks (depend on where you practise)
 'Warm up:range':{scene:'face',sw:{...HALF,holdFin:.8},steps:['Wedge half swings to a flag','Finish balanced every time','Then a few easy 7-irons']},
 'Warm up:home':{scene:'face',sw:{...TQ,tempo:2},noBall:true,steps:['Hip and shoulder turns','Then slow-motion rehearsal swings','No ball, just smooth motion']},
 'Warm up:short':{scene:'putt',short:true,steps:['Ten 3-ft putts','Then ten easy chips with one club','Get a feel for the green speed']},
 'Test it:range':{scene:'targets',steps:['New club and new target every ball','Full pre-shot routine each time','Score each shot pass or fail on the fix']},
 'Test it:home':{scene:'face',sw:{...FULL,stopImpact:true},noBall:true,steps:['Swing at full speed','Stop at impact','Check the fix in a mirror']},
 'Test it:short':{scene:'chip',updown:true,steps:['9 balls from different lies','Chip, then putt out each one','Count how many you save']},
 'Finish:range':{scene:'putt',circle:true,steps:['3-ft circle: balls all round the hole','Hole them one after another','Then 10 long lag putts']},
 'Finish:home':{scene:'putt',gate:true,steps:['Two tees as a gate, 4 ft out','Putt 30 balls through it','Square face, square path']},
 'Finish:short':{scene:'putt',circle:true,steps:['10 lag putts from 30 ft','Then the 3-ft circle','Finish on a made putt']},
};

// ---------- dialog ----------
let dlg,svg,raf=0,t0=0,paused=false,slow=false,spec=null,cycle=4,lastStep=-1,pausedAt=0;
function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);(parent||svg).appendChild(e);return e}
function build(){
  dlg=document.createElement('dialog');dlg.id='demo';dlg.setAttribute('aria-labelledby','demo-title');
  dlg.innerHTML=`<div class="demo-head"><h2 id="demo-title"></h2><button class="demo-x" aria-label="Close">×</button></div>
   <div class="demo-stage"><svg viewBox="0 0 320 220" role="img" aria-label="Animated demonstration"></svg><span class="demo-cue" aria-hidden="true"></span></div>
   <ol class="demo-steps"></ol>
   <div class="demo-ctl"><button class="btn" data-act="play">Pause</button><button class="btn alt" data-act="slow">Slow motion</button></div>`;
  document.body.appendChild(dlg);svg=dlg.querySelector('svg');
  dlg.querySelector('.demo-x').onclick=close;dlg.addEventListener('close',()=>{if(!dlg.open)stop()});
  dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
  dlg.querySelector('[data-act=play]').onclick=()=>{paused=!paused;if(paused){pausedAt=performance.now()}else{t0+=performance.now()-pausedAt;loop()}dlg.querySelector('[data-act=play]').textContent=paused?'Play':'Pause'};
  dlg.querySelector('[data-act=slow]').onclick=e=>{const now=performance.now(),ph=((now-t0)/1000/(cycle*(slow?2.2:1)))%1;slow=!slow;t0=now-ph*cycle*(slow?2.2:1)*1000;e.target.textContent=slow?'Normal speed':'Slow motion';e.target.setAttribute('aria-pressed',slow)};
}
function close(){if(dlg&&dlg.open)dlg.close();stop()}
function stop(){cancelAnimationFrame(raf);raf=0}
function key(name,where){return S[name+':'+where]?name+':'+where:S[name]?name:null}
function open(name,where){
  const k=key(name,where);if(!k)return false;spec=S[k];if(!dlg)build();
  dlg.querySelector('#demo-title').textContent=name;
  dlg.querySelector('.demo-steps').innerHTML=spec.steps.map(s=>`<li>${s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</li>`).join('');
  cycle=spec.sw?swingDur(spec.sw):spec.scene==='targets'?9:spec.scene==='chip'?7.5:spec.scene==='top'?6:6;
  slow=false;dlg.querySelector('[data-act=slow]').textContent='Slow motion';lastStep=-1;
  paused=matchMedia('(prefers-reduced-motion: reduce)').matches;dlg.querySelector('[data-act=play]').textContent=paused?'Play':'Pause';
  if(!dlg.open)dlg.showModal();t0=performance.now()-(paused?cycle*.45*1000:0);pausedAt=performance.now();frame(paused?.45:0);if(!paused)loop();return true}
function loop(){stop();const f=()=>{if(paused)return;const ph=((performance.now()-t0)/1000/(cycle*(slow?2.2:1)))%1;frame(ph);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function setStep(i){if(i===lastStep)return;lastStep=i;dlg.querySelectorAll('.demo-steps li').forEach((li,j)=>li.classList.toggle('on',j===i))}
function cue(t){dlg.querySelector('.demo-cue').textContent=t||''}

// ---------- swing timeline ----------
function swingDur(sw){const k=sw.tempo||1;return (0.7+1.0*k+(sw.pump||0)*0.9+0.3*k+0.5+(sw.holdFin||0.7)+0.6)}
// returns {th: lead-arm angle (+ back, - through), cock: wrist cock 0..1, phase, imp: 0..1 after impact}
function swingAt(ph,sw){
  const k=sw.tempo||1,D=[0.7,1.0*k,(sw.pump||0)*0.9,0.3*k,0.5,sw.holdFin||0.7,0.6],T=D.reduce((a,b)=>a+b,0);let t=ph*T;
  const amp=sw.amp,fin=sw.fin;
  if((t-=D[0])<0)return{th:0,cock:0,phase:'address',imp:-1};
  if(t<D[1]){const u=io(t/D[1]);return{th:amp*u,cock:clamp((amp*u-25)/90,0,1),phase:'back',imp:-1}}t-=D[1];
  if(t<D[2]){const n=sw.pump,u=t/D[2]*n,f=u%1,d=Math.sin(f*Math.PI);return{th:lerp(amp,95,d),cock:clamp(lerp(1,.8,d),0,1),phase:'pump',imp:-1,pump:Math.floor(u)+1}}t-=D[2];
  if(t<D[3]){const u=ein(t/D[3]),th=amp*(1-u);return{th,cock:th>40?1:th/40,phase:'down',imp:-1}}t-=D[3];
  if(sw.stopImpact){if(t<D[4]+D[5])return{th:0,cock:0,phase:'stop',imp:0};t-=D[4]+D[5];const u=io(clamp(t/D[6],0,1));return{th:0,cock:0,phase:'return',imp:1}}
  if(t<D[4]){const u=eout(t/D[4]);return{th:-fin*u,cock:0,phase:'through',imp:u}}t-=D[4];
  if(t<D[5])return{th:-fin,cock:0,phase:'finish',imp:1};t-=D[5];
  const u=io(t/D[6]);return{th:-fin*(1-u),cock:0,phase:'return',imp:1,ret:u}}

// ---------- scenes ----------
function face(ph){
  const sw=spec.sw,p=swingAt(ph,sw),close=spec.close,Z=close?1.55:1;
  const G=190,cx=160,R=(sw.R||48),L=47*(sw.R?0.92:1);
  // camera: close-ups zoom on the ball
  const g=el('g',{transform:close?`translate(${160-160*Z} ${G-G*Z-14}) scale(${Z})`:''});
  el('rect',{x:-400,y:G,width:1200,height:200,fill:C.grass2},g);
  // stance and body
  const lead=p.phase==='address'||p.phase==='back'||p.phase==='pump'?0:1;
  let sw2=spec.together?5:18;let leadFoot=cx+sw2,trailFoot=cx-sw2;
  if(spec.step){const s=p.phase==='down'?0.6:p.phase==='through'||p.phase==='finish'?1:p.phase==='return'?1-(p.ret||0):0;leadFoot=cx+5+18*s;trailFoot=cx-5}
  const shift=p.phase==='down'?3:(p.imp>=0?lerp(3,8,clamp(p.imp,0,1)):p.phase==='back'?-2:0)+(sw.fwd?3:0);
  const hipX=cx+shift,hipY=132,shX=cx+shift*.5,shY=94,piv={x:shX,y:shY+2};
  const leg=(fx,hx,heel)=>{el('path',{d:`M${hx} ${hipY} L${(hx+fx)/2+(fx>cx?2:-2)} ${hipY+28} L${fx} ${G-3}`,stroke:C.ink,'stroke-width':5,'stroke-linecap':'round',fill:'none'},g);
    el('path',{d:heel?`M${fx-2} ${G-6} L${fx+9} ${G-1}`:`M${fx-5} ${G-2} L${fx+8} ${G-2}`,stroke:C.ink,'stroke-width':4,'stroke-linecap':'round'},g)};
  const heelUp=spec.heelUp||(p.phase==='finish'||p.phase==='through')&&!spec.chip;
  leg(trailFoot,hipX-7,heelUp);leg(leadFoot,hipX+7,false);
  if(spec.heelUp&&p.phase!=='address'){el('circle',{cx:trailFoot+4,cy:G-10,r:6,fill:'none',stroke:C.lime,'stroke-width':2},g)}
  el('path',{d:`M${hipX} ${hipY} L${shX} ${shY}`,stroke:C.ink,'stroke-width':7,'stroke-linecap':'round'},g);
  el('circle',{cx:cx+shift*.3,cy:shY-20,r:10,fill:C.ink},g);
  // arms and club
  const th=p.th,h={x:piv.x-R*Math.sin(rad(th)),y:piv.y+R*Math.cos(rad(th))};
  let phi=th>=0?th+(sw.cock!==undefined?sw.cock:1)*88*p.cock:th*1.18;
  if(sw.holdOff&&(p.phase==='through'||p.phase==='finish'))phi=th-lerp(0,80,p.imp);
  const hd={x:h.x-L*Math.sin(rad(phi)),y:h.y+L*Math.cos(rad(phi))};
  el('path',{d:`M${shX-10} ${shY+2} L${h.x} ${h.y} M${shX+10} ${shY+2} L${h.x} ${h.y}`,stroke:C.ink,'stroke-width':4,'stroke-linecap':'round',fill:'none'},g);
  el('path',{d:`M${h.x} ${h.y} L${hd.x} ${hd.y}`,stroke:'#c9d3cc','stroke-width':2.4,'stroke-linecap':'round'},g);
  const face=el('rect',{x:hd.x-5,y:hd.y-2,width:10,height:4,rx:1.5,fill:'#9aa7a0',transform:`rotate(${phi} ${hd.x} ${hd.y})`},g);
  if(sw.holdOff&&(p.phase==='finish')){el('path',{d:`M${hd.x} ${hd.y-6} l0 -14 m-4 4 l4 -4 4 4`,stroke:C.lime,'stroke-width':2,fill:'none'},g)}
  el('circle',{cx:h.x,cy:h.y,r:4,fill:C.lime},g);
  if(spec.split){const d={x:Math.sin(rad(phi)),y:-Math.cos(rad(phi))},t={x:h.x-d.x*10,y:h.y-d.y*10};el('circle',{cx:t.x,cy:t.y,r:4,fill:'#9fd0ff'},g)}
  // props at the ball
  const bx=cx,by=G-3.5;
  if(spec.towel)el('rect',{x:bx-30,y:G-3,width:16,height:4,rx:1,fill:C.prop},g);
  if(spec.line)el('path',{d:`M${bx+1} ${G-1} L${bx+1} ${G+10}`,stroke:'#fff','stroke-width':1.2,'stroke-dasharray':'2 1.5'},g);
  if(spec.tee){el('rect',{x:bx-1,y:G-1.5,width:2,height:6,fill:C.prop},g)}
  if(spec.coin)el('ellipse',{cx:bx,cy:G+.5,rx:4,ry:1.2,fill:C.prop},g);
  // low point marks
  const after=p.imp>0||p.phase==='finish'||p.phase==='return'||p.phase==='stop';
  const brushLoop=spec.brush?Math.floor(((performance.now()-t0)/1000/(cycle*(slow?2.2:1))))%3:0;
  if((spec.divot||spec.brush||spec.tee||spec.coin)&&after){el('rect',{x:bx+(spec.brush?-3:2),y:G-.5,width:spec.brush?10:14,height:2.2,rx:1,fill:'#5b4a2e'},g)}
  const noBall=spec.noBall||(spec.brush&&brushLoop<2);
  if(!noBall){
    if(!after)el('circle',{cx:bx,cy:by,r:3.5,fill:C.ball},g);
    else if(p.imp>=0&&p.phase!=='stop'){const u=clamp(p.phase==='through'?p.imp:1,0,1),fl=spec.chip?.5:1;el('circle',{cx:bx+u*120*fl,cy:by-Math.sin(u*Math.PI*.8)*70*fl,r:3.5-u*1.5,fill:C.ball},g)}
  }
  if(spec.equal){const a=el('path',{d:`M${bx-40} ${G+8} L${bx-4} ${G+8} M${bx+4} ${G+8} L${bx+40} ${G+8}`,stroke:C.lime,'stroke-width':2},g)}
  if(spec.grip&&(p.phase==='address')){ // inset: lead hand with knuckles showing
    const ig=el('g',{transform:'translate(230 18)'});el('rect',{x:0,y:0,width:76,height:64,rx:12,fill:'rgba(0,0,0,.45)'},ig);
    el('rect',{x:34,y:6,width:8,height:52,rx:3,fill:'#c9d3cc'},ig);el('rect',{x:18,y:18,width:40,height:26,rx:10,fill:'#e9c9a8'},ig);
    [24,32,40].forEach(x=>el('circle',{cx:x,cy:22,r:2.6,fill:'#b8916c'},ig));}
  // cues
  let txt='';
  if(spec.count)txt=p.phase==='back'?'ONE':(p.phase==='down'||p.phase==='through')?'TWO':'';
  if(sw.pump&&p.phase==='pump')txt='PUMP '+p.pump;
  if(sw.stopImpact&&p.phase==='stop')txt='STOP: CHECK IT';
  if(sw.holdOff&&p.phase==='finish')txt='FACE TO THE SKY';
  if(spec.grip&&p.phase==='finish')txt='HOLD 3 · 2 · 1';
  if(spec.brush)txt=brushLoop<2?`BRUSH ${brushLoop+1}`:'NOW WITH A BALL';
  cue(txt);
  const n=spec.steps.length,stepI=p.phase==='address'?0:(p.phase==='finish'||p.phase==='return'||p.phase==='stop')?n-1:Math.min(1,n-1);setStep(stepI);
}
function dtl(ph){
  const sw=spec.sw,p=swingAt(ph,sw),G=190;
  el('rect',{x:0,y:G,width:320,height:40,fill:C.grass2});
  const bad=Math.floor(((performance.now()-t0)/1000/(cycle*(slow?2.2:1))))%2===1; // every other swing shows the mistake
  const ext=bad&&(p.phase==='down'||p.phase==='through'||p.phase==='finish')?clamp(p.phase==='down'?.6:1,0,1):0;
  const hip={x:118+ext*14,y:132-ext*6},sh={x:156+ext*4,y:94-ext*14},head={x:sh.x+10,y:sh.y-16};
  const col=bad?C.bad:C.ink;
  el('path',{d:`M${hip.x} ${hip.y} L${136} ${162} L${128} ${G-3}`,stroke:col,'stroke-width':5,fill:'none','stroke-linecap':'round'});
  el('path',{d:`M${hip.x+3} ${hip.y} L${140} ${162} L${133} ${G-3}`,stroke:col,'stroke-width':5,fill:'none','stroke-linecap':'round',opacity:.7});
  el('path',{d:`M${124} ${G-2} L${142} ${G-2}`,stroke:col,'stroke-width':4,'stroke-linecap':'round'});
  el('path',{d:`M${hip.x} ${hip.y} L${sh.x} ${sh.y}`,stroke:col,'stroke-width':7,'stroke-linecap':'round'});
  el('circle',{cx:head.x,cy:head.y,r:10,fill:col});
  if(spec.posture)el('path',{d:`M${118-20} ${132+20*0.97} L${156+30} ${94-30*0.97}`,stroke:C.lime,'stroke-width':1.5,'stroke-dasharray':'4 4'});
  // arms swing roughly around the shoulder in this view
  const th=p.th,R=48,h={x:sh.x+R*Math.sin(rad(28-th*.9)),y:sh.y+R*Math.cos(rad(28-th*.9))};
  const phi=28-th*.9-(th>0?88*p.cock:th*.25),L=50,hd={x:h.x+L*Math.sin(rad(phi)),y:h.y+L*Math.cos(rad(phi))};
  el('path',{d:`M${sh.x} ${sh.y+2} L${h.x} ${h.y}`,stroke:col,'stroke-width':4,'stroke-linecap':'round'});
  el('path',{d:`M${h.x} ${h.y} L${hd.x} ${hd.y}`,stroke:'#c9d3cc','stroke-width':2.4,'stroke-linecap':'round'});
  el('circle',{cx:h.x,cy:h.y,r:4,fill:C.lime});
  const after=p.imp>0||p.phase==='finish'||p.phase==='return';
  if(!after)el('circle',{cx:200,cy:G-3.5,r:3.5,fill:C.ball});
  if(spec.heels&&(p.phase==='down'||p.phase==='through')){const c=bad?C.bad:C.lime;el('path',{d:bad?'M146 170 l0 14 m-4 -4 l4 4 4 -4':'M124 170 l0 14 m-4 -4 l4 4 4 -4',stroke:c,'stroke-width':2.5,fill:'none'})}
  cue(bad?(spec.heels?'TOES: TOO CLOSE TO THE BALL':'STOOD UP: EARLY EXTENSION'):(spec.heels&&p.phase==='down'?'HEELS':spec.posture&&p.phase==='through'?'HOLD THE ANGLE':''));
  setStep(p.phase==='address'?0:p.phase==='back'?0:(p.phase==='down'||p.phase==='through')?1:2);
}
function top(ph){
  // overhead: target to the right, golfer below the ball facing up
  const B={x:150,y:100},bad=Math.floor(((performance.now()-t0)/1000/(cycle*(slow?2.2:1))))%2===1&&['gate','two'].includes(spec.path);
  el('rect',{x:0,y:0,width:320,height:220,fill:C.grass2});
  el('path',{d:'M20 100 L300 100',stroke:'rgba(255,255,255,.18)','stroke-width':1,'stroke-dasharray':'5 6'});
  el('path',{d:'M296 92 l10 8 -10 8',stroke:'rgba(255,255,255,.4)','stroke-width':1.5,fill:'none'});
  el('text',{x:300,y:84,'text-anchor':'end',fill:C.mute,'font-size':10,'font-family':'Barlow,sans-serif'}).textContent='target';
  // golfer from above
  el('ellipse',{cx:150,cy:150,rx:22,ry:12,fill:'#9db3a5'});el('circle',{cx:150,cy:150,r:9,fill:C.ink});
  el('ellipse',{cx:128,cy:168,rx:5,ry:9,fill:C.ink});el('ellipse',{cx:172,cy:168,rx:5,ry:9,fill:C.ink});
  const ph2=ph*6/(6);const sw=ph<.25?0:ph<.55?(ph-.25)/.3:1; // 0..1 along the downswing path
  // props
  if(spec.path==='gate')el('rect',{x:118,y:84,width:16,height:10,rx:4,fill:bad&&sw>.35&&sw<.6?C.bad:C.prop});
  if(spec.path==='two')el('circle',{cx:156,cy:88,r:3.5,fill:'#ffffff',opacity:.8});
  if(spec.path==='stick')el('path',{d:'M90 112 L230 84',stroke:C.prop,'stroke-width':3,'stroke-linecap':'round'});
  if(spec.path==='bpos'){el('path',{d:'M110 178 L190 178',stroke:C.prop,'stroke-width':3,'stroke-linecap':'round'});el('path',{d:'M156 178 L156 96',stroke:C.prop,'stroke-width':3,'stroke-linecap':'round'})}
  if(spec.path==='aim'){el('path',{d:'M108 180 L192 180',stroke:C.prop,'stroke-width':3,'stroke-linecap':'round'});
    if(ph>.55){el('path',{d:'M108 180 L300 180',stroke:C.lime,'stroke-width':1.5,'stroke-dasharray':'4 4'});el('path',{d:'M150 100 L300 100',stroke:C.lime,'stroke-width':1.5,'stroke-dasharray':'4 4'})}}
  el('circle',{cx:B.x,cy:B.y,r:4,fill:C.ball});
  // club path
  if(!['bpos','aim'].includes(spec.path)){
    const tilt=spec.path==='stick'?-0.2:0,f=s=>({x:B.x+75*s,y:B.y+26*s*s+(bad?30*s:0)+tilt*75*s});
    const pts=[];for(let s=-1.3;s<=-1.3+2.6*sw+1e-6;s+=.05)pts.push(f(s));
    if(pts.length>1)el('path',{d:'M'+pts.map(q=>q.x.toFixed(1)+' '+q.y.toFixed(1)).join(' L'),stroke:bad?C.bad:C.lime,'stroke-width':2.5,fill:'none','stroke-linecap':'round'});
    if(sw>0&&sw<1){const q=f(-1.3+2.6*sw);el('rect',{x:q.x-6,y:q.y-3,width:12,height:6,rx:2,fill:'#c9d3cc'})}
  }
  cue(bad?(spec.path==='gate'?'OVER THE TOP: HIT THE HEADCOVER':'OUT TO IN: CLIPPED THE OUTSIDE BALL'):(sw>=1&&['gate','two','stick'].includes(spec.path)?'FROM THE INSIDE ✓':spec.path==='aim'&&ph>.55?'PARALLEL ✓':''));
  setStep(ph<.25?0:ph<.6?1:2);
}
function chip(ph){
  el('rect',{x:0,y:0,width:320,height:220,fill:C.sky});
  el('rect',{x:0,y:170,width:320,height:50,fill:C.grass2});el('rect',{x:120,y:170,width:200,height:8,fill:C.grass});
  el('circle',{cx:290,cy:172,r:4,fill:'#06140e'});el('path',{d:'M290 172 L290 132',stroke:'#fff','stroke-width':1.5});el('path',{d:'M290 132 l14 5 -14 5z',fill:C.bad});
  if(spec.ladder){const k=Math.floor(ph*3),u=(ph*3)%1;[150,180,210].forEach((x,i)=>{el('path',{d:`M${x} 166 L${x} 178`,stroke:i===k?C.lime:'rgba(255,255,255,.5)','stroke-width':2});el('text',{x,y:194,'text-anchor':'middle',fill:i===k?C.lime:C.mute,'font-size':11,'font-family':'Barlow,sans-serif','font-weight':700}).textContent=i+1});
    const land=[150,180,210][k],fl=clamp(u/.55,0,1),bx=lerp(70,land,fl),by=168-Math.sin(fl*Math.PI)*(38+k*8);
    let x=bx,y=by;if(u>.55){const r=eout(clamp((u-.55)/.4,0,1));x=land+r*(60-k*10);y=168}
    el('circle',{cx:x,cy:y,r:3.5,fill:C.ball});cue(`SPOT ${k+1}`);setStep(k===0?0:1);}
  if(spec.updown){const u=ph;let x,y;if(u<.45){const f=u/.45;x=lerp(70,240,f);y=168-Math.sin(f*Math.PI)*42;cue('CHIP')}else if(u<.6){x=240;y=168;cue('')}else{const f=eout(clamp((u-.6)/.3,0,1));x=lerp(240,290,f);y=168;cue(f>=1?'SAVED ✓':'PUTT')}
    el('circle',{cx:x,cy:y,r:3.5,fill:C.ball});setStep(u<.45?0:1);}
  // little golfer
  el('circle',{cx:56,cy:128,r:7,fill:C.ink});el('path',{d:'M56 135 L56 152 M56 152 L50 170 M56 152 L62 170 M56 140 L66 158 L72 170',stroke:C.ink,'stroke-width':3.5,fill:'none','stroke-linecap':'round'});
}
function putt(ph){
  el('rect',{x:0,y:0,width:320,height:220,fill:C.grass});
  const H={x:240,y:110};el('circle',{cx:H.x,cy:H.y,r:7,fill:'#06140e'});
  if(spec.circle){const n=8,k=Math.floor(ph*n),u=(ph*n)%1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,bx=H.x+Math.cos(a)*36,by=H.y+Math.sin(a)*36;
      if(i<k)continue;if(i===k){const f=eout(clamp(u/.7,0,1));el('circle',{cx:lerp(bx,H.x,f),cy:lerp(by,H.y,f),r:4,fill:C.ball,opacity:f>.95?0:1})}else el('circle',{cx:bx,cy:by,r:4,fill:C.ball})}
    cue(`${k} / ${n}`);setStep(k<n-1?1:2);return}
  if(spec.gate){el('rect',{x:150,y:100,width:3,height:6,fill:C.prop});el('rect',{x:150,y:114,width:3,height:6,fill:C.prop});
    const f=eout(clamp(ph/.7,0,1));el('circle',{cx:lerp(70,H.x,f),cy:H.y,r:4,fill:C.ball,opacity:f>.97?0:1});cue(f>.4?'THROUGH THE GATE ✓':'');setStep(f<.3?0:1);return}
  if(spec.fringe){el('rect',{x:280,y:0,width:40,height:220,fill:C.grass2});el('path',{d:'M280 0 L280 220',stroke:C.lime,'stroke-width':2,'stroke-dasharray':'5 5'});
    el('circle',{cx:H.x,cy:H.y,r:0});const tries=[262,274,268],k=Math.floor(ph*3),u=(ph*3)%1,f=eout(clamp(u/.75,0,1));
    for(let i=0;i<k;i++)el('circle',{cx:tries[i],cy:70+i*40,r:4,fill:C.ball,opacity:.55});el('circle',{cx:lerp(30,tries[k],f),cy:70+k*40,r:4,fill:C.ball});cue(f>=1?'JUST SHORT ✓':'');setStep(k===0?0:1);return}
  // short-game warm-up: 3-ft putts
  const f=eout(clamp((ph%.5)/.4,0,1));el('circle',{cx:lerp(196,H.x,f),cy:H.y,r:4,fill:C.ball,opacity:f>.97?0:1});cue('3 FT');setStep(ph<.5?0:1);
}
function targets(ph){
  el('rect',{x:0,y:0,width:320,height:220,fill:C.grass2});
  const T=[{x:90,y:60,c:'PW',d:'80 yd'},{x:200,y:40,c:'7i',d:'150 yd'},{x:260,y:90,c:'Driver',d:'fairway'}];
  const k=Math.floor(ph*3),u=(ph*3)%1;
  T.forEach((t,i)=>{el('path',{d:`M${t.x} ${t.y} L${t.x} ${t.y-22}`,stroke:'#fff','stroke-width':1.5});el('path',{d:`M${t.x} ${t.y-22} l12 4 -12 4z`,fill:i===k?C.lime:C.bad});
    if(i===k)el('circle',{cx:t.x,cy:t.y,r:14,fill:'none',stroke:C.lime,'stroke-width':1.5,'stroke-dasharray':'3 3'})});
  const s={x:160,y:200},t=T[k],f=clamp((u-.25)/.5,0,1),bx=lerp(s.x,t.x,f),by=lerp(s.y,t.y,f)-Math.sin(f*Math.PI)*30;
  el('circle',{cx:bx,cy:by,r:3.5,fill:C.ball});
  cue(u<.25?`${t.c} → ${t.d}`:f>=1?(k===1?'FAIL: try again':'PASS ✓'):'');setStep(u<.25?0:u<.75?1:2);
}
function frame(ph){while(svg.firstChild)svg.removeChild(svg.firstChild);
  el('rect',{x:0,y:0,width:320,height:220,fill:C.sky});
  ({face,dtl,top,chip,putt,targets})[spec.scene](ph)}

window.GCdemo={open,has:(n,w)=>!!key(n,w)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-demo]');if(b){e.preventDefault();open(b.dataset.demo,b.dataset.where||'range')}});
})();
