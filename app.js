
{
const M=[
{id:'slice',g:'full',n:'Slice',m:'flight',p:'M200 285 Q165 140 300 45',tag:'Starts left, curves hard right',
 c:['Clubface open to the swing path at impact','Out-to-in path from the shoulders starting the downswing','Weak grip (hands rotated toward the target)'],
 fix:'Square the face first, then fix the path',cue:'Feel the back of your lead hand point at the ground through impact.',
 d:[{n:'Grip check',h:'See two to three knuckles on your lead hand at address. Rehearse 10 swings holding the finish.',r:'2 min',w:['range','home']},
 {n:'Headcover gate',h:'Place a headcover just outside and behind the ball. Swing without touching it, so the club must approach from inside.',r:'3 × 10 balls',w:['range']},
 {n:'Split-hand release',h:'Hands 3 inches apart on the grip, make half swings and let the toe turn over past the hands.',r:'20 swings',w:['range','home']}]},
{id:'hook',g:'full',n:'Hook',m:'flight',p:'M200 285 Q240 140 100 45',tag:'Starts right, curves hard left',
 c:['Clubface closed to the path','Path too far in-to-out','Hands flipping as the body stalls'],
 fix:'Keep the body turning through impact',cue:'Chest faces the target at the finish, belt buckle first.',
 d:[{n:'Hold-off finish',h:'Make three-quarter swings and hold the clubface facing the sky at waist-high follow-through.',r:'3 × 10 balls',w:['range','home']},
 {n:'Alignment-stick path',h:'Lay a stick on the ground pointing slightly left of target; swing along it.',r:'20 balls',w:['range']},
 {n:'Feet-together swings',h:'Feet together forces the body to rotate rather than the hands to flip.',r:'15 balls',w:['range','home']}]},
{id:'push',g:'full',n:'Push',m:'flight',p:'M200 285 L285 45',tag:'Starts right and stays right',
 c:['Path in-to-out with the face matching it','Ball too far back','Body stalls, arms get stuck behind'],
 fix:'Check ball position and keep rotating',cue:'Ball one ball-width forward of center for mid irons.',
 d:[{n:'Ball-position stick',h:'Lay a stick perpendicular to your toe line to check ball position every shot.',r:'Every ball',w:['range','home']},
 {n:'Pump drill',h:'Go to the top, pump down to hip height twice feeling the lead hip open, then hit.',r:'15 balls',w:['range']}]},
{id:'pull',g:'full',n:'Pull',m:'flight',p:'M200 285 L115 45',tag:'Starts left and stays left',
 c:['Out-to-in path with a square-to-path face','Aim drifting left','Upper body leading the downswing'],
 fix:'Start the downswing from the ground up',cue:'Lead knee and hip move first, shoulders last.',
 d:[{n:'Step-through drill',h:'Start feet together, step toward the target with the lead foot as the club starts down.',r:'15 balls',w:['range','home']},
 {n:'Aim check',h:'Put a club on the ground along your feet after setting up, step behind and check it.',r:'Every 5 balls',w:['range']}]},
{id:'shank',g:'full',n:'Shank',m:'flight',p:'M200 285 L370 190',tag:'Shoots off the hosel, hard right',
 c:['Weight drifting onto the toes','Hands moving away from the body in the downswing','Standing too close'],
 fix:'Stay in your heels and keep hands close',cue:'Swing so the toe of the club hits the ball first.',
 d:[{n:'Two-ball drill',h:'Place a second ball just outside the target ball. Hit only the inside one.',r:'20 balls',w:['range']},
 {n:'Heel weight rehearsal',h:'Make slow half swings feeling weight in your heels at impact.',r:'20 swings',w:['range','home']}]},
{id:'fat',g:'contact',n:'Fat',m:'contact',lp:140,dep:236,tag:'Low point behind the ball',
 c:['Weight hanging on the back foot','Early release (casting)','Ball too far forward'],
 fix:'Move the low point forward',cue:'60 percent of your weight on the lead foot at impact.',
 d:[{n:'Towel drill',h:'Lay a towel 4 inches behind the ball. Hit the ball without touching the towel.',r:'3 × 10 balls',w:['range','short']},
 {n:'Line drill',h:'Draw a line in the turf or on a mat. Make divots that start on the target side of the line.',r:'25 swings',w:['range','short','home']},
 {n:'Lead-foot hold',h:'Hit half shots with the trail heel up the whole time.',r:'15 balls',w:['range']}]},
{id:'thin',g:'contact',n:'Thin',m:'contact',lp:270,dep:222,tag:'Club bottoms out after the ball',
 c:['Standing up through impact','Trying to lift the ball','Chicken-winged lead arm'],
 fix:'Keep your chest down and hit down',cue:'Let the loft lift the ball. You just hit down.',
 d:[{n:'Tee-under-ball',h:'Hit balls off a tee pushed flush with the ground and clip the tee with your iron.',r:'20 balls',w:['range']},
 {n:'Posture hold',h:'Rehearse holding your spine angle until the club is past waist high.',r:'20 swings',w:['home','range']}]},
{id:'top',g:'contact',n:'Topped',m:'contact',lp:200,dep:196,tag:'Club passes over the ball',
 c:['Head and chest lifting early','Ball too far forward','Tension in the arms'],
 fix:'Stay down and finish the turn',cue:'Watch the spot where the ball was for a beat after impact.',
 d:[{n:'Coin under the ball',h:'Imagine (or place) a coin under the ball and strike the coin.',r:'20 balls',w:['range','short']},
 {n:'Half-swing rhythm',h:'Count "one" back, "two" through at half speed to calm arm tension.',r:'15 balls',w:['range','home']}]},
{id:'chip',g:'short',n:'Chunked chips',m:'green',k:'chip',tag:'Chip comes up well short',
 c:['Wrists flipping to scoop','Weight on the back foot','Ball too far forward'],
 fix:'Lean and turn, no scoop',cue:'Hands ahead of the clubhead the whole time.',
 d:[{n:'Grip-down chip',h:'Choke down, weight forward, putting-stroke motion with a little hinge.',r:'30 chips',w:['short','home']},
 {n:'Landing spot ladder',h:'Pick three landing spots 1, 2 and 3 paces onto the green; 5 balls each.',r:'15 balls × 2',w:['short']}]},
{id:'skull',g:'short',n:'Skulled chips',m:'green',k:'skull',tag:'Chip rockets past the hole',
 c:['Leading edge catching the ball\'s equator','Lifting the chest','Decelerating then flicking'],
 fix:'Use the bounce, accelerate through',cue:'Brush the grass; let the sole thump the turf.',
 d:[{n:'Brush drill',h:'Without a ball, brush the grass in the same spot 10 times, then add a ball.',r:'3 × 10',w:['short','home']},
 {n:'Finish-length chips',h:'Follow-through as long as the backswing on every chip.',r:'20 chips',w:['short']}]},
{id:'lag',g:'short',n:'3-putts',m:'green',k:'lag',tag:'First putt leaves a long second',
 c:['Poor speed control on long putts','Reading line but not slope','Stroke length controlled by hit, not swing'],
 fix:'Own your speed from 30 feet',cue:'Look at the hole, not the ball, on lag practice.',
 d:[{n:'Fringe drill',h:'Putt from 30–40 ft trying to stop the ball just short of the fringe.',r:'15 putts',w:['short']},
 {n:'Three-zone ladder',h:'Putt to 20, 30 and 40 ft in random order, aiming to finish inside a 3 ft circle.',r:'18 putts',w:['short','home']}]},
{id:'short',g:'short',n:'Missed short putts',m:'green',k:'short',tag:'Lips out from 4 feet',
 c:['Face not square at impact','Peeking early','Decelerating'],
 fix:'Square face, steady head',cue:'Listen for the ball to drop before looking up.',
 d:[{n:'Gate drill',h:'Two tees just wider than the putter head; stroke through without touching them.',r:'25 putts',w:['short','home']},
 {n:'Circle of 3 ft',h:'Six balls around the hole at 3 ft. Make all six in a row before moving to 4 ft.',r:'Until done',w:['short','home']}]}];

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('gc-'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('gc-'+k,JSON.stringify(v))}catch(e){}}};
let cur=store.get('miss','slice');
const where={range:'range',home:'home',short:'short game area'};

function pic(x){document.dispatchEvent(new CustomEvent('miss',{detail:x}))}
function rx(x){
  $('#rx').innerHTML=`<h2>${esc(x.n)}</h2><div class="lab">Most likely causes</div><ul>${x.c.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>
  <div class="fix"><b>Your one fix: ${esc(x.fix)}</b>${esc(x.cue)}</div>
  <div class="lab">Drills</div>${x.d.map(d=>`<div class="drill"><h3>${esc(d.n)} <span class="reps">· ${esc(d.r)}</span></h3><div>${esc(d.h)}</div><div class="note">Works at: ${d.w.map(w=>where[w]).join(', ')}</div><button class="btn alt showme" data-demo="${esc(d.n)}" data-where="${d.w[0]}"><span aria-hidden="true">▶</span> Show me</button></div>`).join('')}
  <div class="row"><button class="btn" id="toplan">Build a practice plan for this</button></div>`;
  $('#toplan').onclick=()=>{$('#p-focus').value=x.id;if(x.g==='short')$('#p-where').value='short';buildPlan();tab('plan')};
}
function chips(){
  ['full','contact','short'].forEach(g=>{$('#c-'+g).innerHTML=M.filter(x=>x.g===g).map(x=>`<button class="chip" data-id="${x.id}" aria-pressed="${x.id===cur}">${esc(x.n)}</button>`).join('')});
}
function show(id){cur=id;store.set('miss',id);const x=M.find(m=>m.id===id)||M[0];chips();pic(x);rx(x);$('#h-fix').textContent=x.fix;$('#h-from').textContent='From your '+x.n.toLowerCase()}
document.addEventListener('click',e=>{const c=e.target.closest('.chip');if(c)show(c.dataset.id)});

const TABS=['fix','swing','shots','play','round','plan'];
const TITLES={fix:"What's your miss?",swing:'Swing check',shots:'Shots',play:'On the course',round:'Your round',plan:'Practice'};
let mode=store.get('mode','cards'),curTab='fix';
// Cards mode puts the one 3D canvas in the active screen's top card; 3D mode puts it behind everything.
function place(){
  const cv=document.getElementById('world'),cr=document.getElementById('credit'),rb=document.getElementById('replaybar'),cc=document.getElementById('coachcap');
  if(mode==='cards'){const h=document.querySelector('#'+curTab+' .hero3d');if(h&&cv.parentElement!==h)h.prepend(cv);if(h&&cr)h.after(cr);
    const sw=document.querySelector('#swing .hero3d');if(sw){sw.after(cc);cc.after(rb)}}
  else{if(cv.parentElement!==document.body)document.body.prepend(cv);if(cr)document.body.append(cr);document.body.append(rb,cc)}
  dispatchEvent(new Event('resize'))}
function setMode(m){mode=m==='range'?'range':'cards';store.set('mode',mode);document.body.classList.toggle('mode-cards',mode==='cards');document.body.classList.toggle('mode-range',mode==='range');
  document.querySelectorAll('.mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  const pn=document.getElementById('panel');if(pn)pn.classList.remove('min');place()}
function tab(t){if(t==='log'){tab('plan');setTimeout(()=>{const l=document.getElementById('log');if(l)l.scrollIntoView({block:'start'})},60);return}
  if(!TABS.includes(t))t='fix';curTab=t;const pn=document.getElementById('panel');if(pn){pn.scrollTop=0;pn.classList.remove('min')}
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==t);
  const ti=document.getElementById('scr-title');if(ti)ti.textContent=TITLES[t];place();
  document.dispatchEvent(new CustomEvent('tab',{detail:t}));try{if(location.hash!=='#'+t)history.replaceState(null,'','#'+t)}catch(e){}}
document.querySelectorAll('.mode button').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)tab(g.dataset.go)});
setMode(mode);
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>tab(b.dataset.t));
// the #hash in the URL makes the browser scroll the panel to that section on load; undo it
addEventListener('load',()=>{const pn=document.getElementById('panel');if(pn)setTimeout(()=>pn.scrollTop=0,0)});

const opts=M.map(x=>`<option value="${x.id}">${esc(x.n)}</option>`).join('');
$('#p-focus').innerHTML=opts;$('#l-focus').innerHTML=opts+'<option value="general">General practice</option>';
const warm={range:'Wedge half swings to a flag, finishing balanced. Then a few 7-irons.',home:'Hip and shoulder turns, then 20 slow-motion rehearsal swings.',short:'Ten 3-ft putts, then ten easy chips with one club.'};
const test={range:'Play 9 holes on the range: new club and target every ball, full pre-shot routine. Score each shot pass or fail on the fix.',home:'Mirror check: make 10 swings at full speed and stop at impact to check the fix.',short:'Up-and-down game: 9 balls from different lies, chip and putt out each one. Count saves.'};
const finish={range:'Short game area or putting green: 3-ft circle drill, then 10 lag putts.',home:'Putting gate: 30 putts through two tees at 4 ft.',short:'Finish with 10 lag putts from 30 ft and the 3-ft circle.'};
let lastPlan=null;
function buildPlan(){
  const T=+$('#p-time').value,w=$('#p-where').value,x=M.find(m=>m.id===$('#p-focus').value);
  let drills=x.d.filter(d=>d.w.includes(w));const fallback=!drills.length;if(fallback)drills=x.d;
  const wt=Math.round(T*.15),ft=Math.round(T*.4),tt=Math.round(T*.25),st=T-wt-ft-tt;
  const per=Math.max(5,Math.round(ft/drills.length));
  const blocks=[{t:wt,n:'Warm up',h:warm[w]},...drills.map(d=>({t:per,n:d.n,h:d.h+' ('+d.r+')'})),{t:tt,n:'Test it',h:test[w]},{t:st,n:'Finish',h:finish[w]}];
  lastPlan={focus:x.id,n:x.n,w};
  $('#p-title').textContent=`${T} minutes on ${x.n.toLowerCase()} at the ${where[w]}`;
  $('#p-out').innerHTML=(fallback?`<p class="note">None of this miss's drills are built for the ${where[w]}; these need a range or short game area.</p>`:'')+
  `<div class="fix"><b>${esc(x.fix)}</b>${esc(x.cue)}</div>`+
  blocks.map((b,i)=>`<div class="block"><span class="t">${b.t}′</span><h3>${esc(b.n)}</h3><label class="bdo"><input type="checkbox" data-b="${i}"><span>${esc(b.h)}</span></label><button class="btn alt showme" data-demo="${esc(b.n)}" data-where="${w}"><span aria-hidden="true">▶</span> Show me</button></div>`).join('');
}
$('#p-out').addEventListener('change',e=>{if(e.target.type==='checkbox')e.target.closest('.block').classList.toggle('done',e.target.checked)});
$('#p-go').onclick=buildPlan;
$('#p-save').onclick=()=>{if(!lastPlan)buildPlan();$('#l-focus').value=lastPlan.focus;$('#l-notes').value=`${$('#p-time').value} min plan at the ${where[lastPlan.w]}. `;tab('log');$('#l-notes').focus()};

const B=[[0,.58,.62,30,.5],[5,.53,.47,31,1],[10,.48,.33,32.5,1.8],[15,.43,.22,33.5,2.6],[20,.38,.14,34.5,3.4],[30,.30,.06,36.5,5],[40,.25,.03,38,6.5]];
function bench(h){h=Math.max(0,Math.min(40,h));let i=0;while(i<B.length-2&&B[i+1][0]<h)i++;const a=B[i],b=B[i+1],f=(h-a[0])/(b[0]-a[0]);return a.map((v,j)=>v+(b[j]-v)*f)}
// Course lookup: OpenGolfAPI (free, no key, ODbL). Gives par per hole for the score-to-par line
// and the number of fairway holes (every hole that isn't a par 3).
const OGA='https://api.opengolfapi.org/v1/courses';
let course=store.get('course',null),qTimer=0;
function drawCourse(){
  const el=$('#r-course');if(!course){el.innerHTML='';return}
  const sc=(course.scorecard||[]).slice(0,18);
  el.innerHTML=`<div class="fix" style="margin-top:10px"><b>${esc(course.name.replace(/ At /,' at '))}</b>${esc([course.city,course.state].filter(Boolean).join(', '))}${course.par?` · par ${esc(course.par)}`:''} <button class="linkbtn" id="r-clear">Change</button>`+
    (sc.length?`<div class="par">${sc.map(h=>`<span><b>${h.hole}</b>${h.par}</span>`).join('')}</div>`:'<span class="note" style="display:block">No hole-by-hole pars for this course yet.</span>')+`</div>`;
  $('#r-clear').onclick=()=>{course=null;store.set('course',null);drawCourse();$('#r-q').value='';$('#r-q').focus();round()};
}
async function pickCourse(id){
  $('#r-results').innerHTML='<span class="note">Loading the scorecard…</span>';
  try{const r=await fetch(`${OGA}/${encodeURIComponent(id)}`);if(!r.ok)throw new Error(r.status);const c=await r.json();
    course={id:c.id,name:c.name,city:c.city,state:c.state,par:c.par,scorecard:c.scorecard||[]};store.set('course',course);
    const sc=course.scorecard.slice(0,18);if(sc.length===18)$('#r-firn').value=sc.filter(h=>h.par>=4).length;
    $('#r-results').innerHTML='';$('#r-q').value='';drawCourse();round();
  }catch(e){$('#r-results').innerHTML='<span class="note">Could not load that course. Try again in a moment.</span>'}
}
$('#r-q').addEventListener('input',e=>{
  clearTimeout(qTimer);const q=e.target.value.trim(),out=$('#r-results');
  if(q.length<3){out.innerHTML='';return}
  qTimer=setTimeout(async()=>{
    out.innerHTML='<span class="note">Searching…</span>';
    try{const r=await fetch(`${OGA}/search?q=${encodeURIComponent(q)}`);if(!r.ok)throw new Error(r.status);const j=await r.json();
      if(q!==$('#r-q').value.trim())return;
      const cs=(j.courses||[]).slice(0,8);
      out.innerHTML=cs.length?cs.map(c=>`<button type="button" data-id="${esc(c.id)}">${esc(c.name.replace(/ At /,' at '))}<small>${esc([c.city,c.state].filter(Boolean).join(', '))}${c.par?` · par ${esc(c.par)}`:''}</small></button>`).join(''):'<span class="note">No courses found. OpenGolfAPI covers US courses; try part of the name.</span>';
      out.querySelectorAll('button').forEach(b=>b.onclick=()=>pickCourse(b.dataset.id));
    }catch(err){out.innerHTML='<span class="note">Course search is unavailable right now.</span>'}
  },350);
});
drawCourse();
function round(){
  const v=id=>+$(id).value||0,h=v('#r-hcp'),fn=Math.max(1,v('#r-firn')),bm=bench(h);
  const items=[
   {n:'Driving',k:'slice',s:(bm[1]-v('#r-fir')/fn)*fn*.3,d:`${v('#r-fir')}/${fn} fairways, typical ${Math.round(bm[1]*fn)}`},
   {n:'Approach',k:'fat',s:(bm[2]*18-v('#r-gir'))*.6,d:`${v('#r-gir')} greens, typical ${Math.round(bm[2]*18)}`},
   {n:'Putting',k:'lag',s:v('#r-putts')-bm[3],d:`${v('#r-putts')} putts, typical ${bm[3].toFixed(0)}`},
   {n:'Penalties',k:'slice',s:v('#r-pen')-bm[4],d:`${v('#r-pen')} penalty strokes, typical ${bm[4].toFixed(0)}`}].sort((a,b)=>b.s-a.s);
  const mx=Math.max(1,...items.map(i=>Math.abs(i.s)));const top=items[0];
  $('#r-title').textContent=top.s>0.4?`${top.n} cost you the most this round`:'Your round was on par with your handicap';
  const sc=v('#r-score'),par=course&&course.par,vp=par?sc-par:null;
  const exp=par?Math.round(par+h):0,dv=sc-exp;
  const parLine=par?`<p style="margin-top:0">${sc} at ${esc(course.name.replace(/ At /,' at '))} is ${vp===0?'even par':vp>0?`${vp} over par`:`${-vp} under par`}. A good round for a ${h} handicap is about ${exp} on a par-${par} course of average difficulty, and most rounds land a few shots higher because a handicap tracks your better scores. ${dv<=-2?'So this beat your handicap: a great day.':dv<=4?'So this was about your normal game.':`So this was about ${dv} shots worse than a good day.`}</p>`:'';
  $('#r-out').innerHTML=parLine+items.map(i=>`<div class="bar"><span>${i.n}</span><span class="tr"><span class="fl" style="display:block;width:${Math.abs(i.s)/mx*100}%;background:${i.s>0?'var(--flag)':'var(--deep)'}"></span></span><span class="v">${Math.abs(i.s)<.05?'':i.s>0?'−':'+'}${Math.abs(i.s).toFixed(1)}</span></div><div class="note" style="margin:-6px 0 8px">${esc(i.d)}</div>`).join('')+
  `<p class="note">Red bars are shots lost against the typical golfer at ${h} handicap; green bars are shots gained.</p>`+
  (top.s>0.4?`<div class="fix"><b>Next practice: ${top.n.toLowerCase()}</b>${top.n==='Putting'?'Spend half your next session on lag putting and 3-footers.':top.n==='Penalties'?'Pick safer targets off the tee and work on your curve so the misses stay in play.':top.n==='Approach'?'Clean contact first: strike drills before distance.':'Tighten your tee-shot dispersion with a fix for your stock miss.'}</div><div class="row"><button class="btn" id="r-go">Open the matching drills</button></div>`:'');
  document.dispatchEvent(new CustomEvent('round',{detail:{title:$('#r-title').textContent,items:items.map(i=>({n:i.n,s:i.s}))}}));
  const g=$('#r-go');if(g)g.onclick=()=>{show(top.k);tab('fix')};
  store.set('round',['#r-hcp','#r-score','#r-fir','#r-firn','#r-gir','#r-putts','#r-pen'].map(id=>$(id).value));
}
const saved=store.get('round',null);if(saved)['#r-hcp','#r-score','#r-fir','#r-firn','#r-gir','#r-putts','#r-pen'].forEach((id,i)=>$(id).value=saved[i]);
document.querySelectorAll('#round input').forEach(i=>i.oninput=round);

let log=store.get('log',[{d:'2026-11-22',f:'fat',r:2,n:'Towel drill helped after about 15 balls. Fat ones came back late when tired.'},{d:'2026-11-18',f:'lag',r:3,n:'Fringe drill: 11 of 15 stopped inside 3 ft.'}]);
const rate={3:'Clicking',2:'Some progress',1:'Struggled'};
function drawLog(){
  $('#l-list').innerHTML=log.length?log.map((e,i)=>`<div class="card entry"><div><h3>${esc((M.find(m=>m.id===e.f)||{n:'General practice'}).n)}</h3><div class="note">${esc(e.d)} · ${esc(rate[e.r]||'')}</div><div>${esc(e.n)}</div></div><button class="x" data-i="${i}" aria-label="Delete session">×</button></div>`).join('')+'<p class="note">The first two entries are examples. Sessions are saved in this browser only.</p>':'<div class="empty">No sessions yet. Log your first one on the left.</div>';
}
$('#l-list').addEventListener('click',e=>{const b=e.target.closest('.x');if(b){log.splice(+b.dataset.i,1);store.set('log',log);drawLog()}});
$('#l-date').value=new Date().toISOString().slice(0,10);
$('#l-add').onclick=()=>{log.unshift({d:$('#l-date').value,f:$('#l-focus').value,r:+$('#l-rate').value,n:$('#l-notes').value.trim()});log=log.slice(0,50);store.set('log',log);$('#l-notes').value='';$('#l-msg').textContent='Saved.';drawLog();setTimeout(()=>$('#l-msg').textContent='',2000)};

window.GC={M,show,tab,store,esc,round,addLog:(f,n)=>{log.unshift({d:new Date().toISOString().slice(0,10),f,r:2,n});store.set('log',log);drawLog()}};
show(cur);$('#p-focus').value=cur;buildPlan();round();drawLog();
const h=location.hash.slice(1);tab([...TABS,'log'].includes(h)?h:'fix');
addEventListener('hashchange',()=>{const t=location.hash.slice(1);if([...TABS,'log'].includes(t))tab(t)});
}
