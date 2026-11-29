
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

function pic(x){
  let s='';
  if(x.m==='flight'){
    s=`<rect width="400" height="300" fill="var(--rough)"/><path d="M140 300 Q130 150 165 0 L235 0 Q270 150 260 300Z" fill="var(--fair)"/>
    <ellipse cx="200" cy="38" rx="48" ry="22" fill="var(--green)"/><path d="M200 38 V8" stroke="#fff" stroke-width="2"/><path d="M200 8 l18 6 -18 6Z" fill="var(--flag)"/>
    <path d="M200 285 L200 40" stroke="#fff" stroke-width="2" stroke-dasharray="6 7" opacity=".7"/>
    <path id="flight" d="${x.p}" fill="none" stroke="var(--flag)" stroke-width="4" stroke-linecap="round"/>
    <circle cx="200" cy="285" r="6" fill="var(--ball)" stroke="#333"/>`;
  }else if(x.m==='contact'){
    const lp=x.lp,dep=x.dep;
    s=`<rect width="400" height="300" fill="light-dark(#dbeefa,#0d2a38)"/><rect y="220" width="400" height="80" fill="var(--rough)"/><rect y="220" width="400" height="8" fill="var(--fair)"/>
    ${dep>222?`<ellipse cx="${lp}" cy="224" rx="34" ry="${(dep-220)/1.4}" fill="light-dark(#7a5b3a,#4a3622)"/>`:''}
    <path d="M40 40 Q${lp} ${dep*2-60} 360 40" fill="none" stroke="var(--deep)" stroke-width="3" stroke-dasharray="8 6"/>
    <circle cx="${lp}" cy="${dep}" r="7" fill="var(--flag)"/>
    <circle cx="200" cy="212" r="9" fill="var(--ball)" stroke="#333"/>
    <text x="${lp}" y="${dep>226?270:180}" text-anchor="middle" font-size="15" font-family="Barlow" fill="var(--ink)">low point</text>
    <text x="200" y="290" text-anchor="middle" font-size="13" font-family="Barlow" fill="var(--ink)" opacity=".8">target →</text>`;
  }else{
    const k=x.k;const end={chip:[170,190],skull:[300,60],lag:[205,150],short:[214,96]}[k];
    const start={chip:[60,270],skull:[60,270],lag:[200,280],short:[195,130]}[k];
    s=`<rect width="400" height="300" fill="var(--rough)"/><ellipse cx="210" cy="140" rx="190" ry="125" fill="var(--green)"/>
    <ellipse cx="330" cy="250" rx="60" ry="22" fill="var(--sand)"/>
    <circle cx="205" cy="90" r="20" fill="none" stroke="#fff" stroke-dasharray="4 4" opacity=".8"/>
    <circle cx="205" cy="90" r="7" fill="#1a1a1a"/><path d="M205 90 V40" stroke="#fff" stroke-width="2"/><path d="M205 40 l18 6 -18 6Z" fill="var(--flag)"/>
    <path id="flight" d="M${start} Q${(start[0]+end[0])/2+(k==='short'?18:0)} ${(start[1]+end[1])/2} ${end}" fill="none" stroke="var(--flag)" stroke-width="4" stroke-linecap="round"/>
    <circle cx="${end[0]}" cy="${end[1]}" r="6" fill="var(--ball)" stroke="#333"/>`;
  }
  $('#pic').innerHTML=s;$('#pictag').textContent=x.tag;
}
function rx(x){
  $('#rx').innerHTML=`<h2>${esc(x.n)}</h2><div class="lab">Most likely causes</div><ul>${x.c.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>
  <div class="fix"><b>Your one fix: ${esc(x.fix)}</b>${esc(x.cue)}</div>
  <div class="lab">Drills</div>${x.d.map(d=>`<div class="drill"><h3>${esc(d.n)} <span class="reps">· ${esc(d.r)}</span></h3><div>${esc(d.h)}</div><div class="note">Works at: ${d.w.map(w=>where[w]).join(', ')}</div></div>`).join('')}
  <div class="row"><button class="btn" id="toplan">Build a practice plan for this</button></div>`;
  $('#toplan').onclick=()=>{$('#p-focus').value=x.id;if(x.g==='short')$('#p-where').value='short';buildPlan();tab('plan')};
}
function chips(){
  ['full','contact','short'].forEach(g=>{$('#c-'+g).innerHTML=M.filter(x=>x.g===g).map(x=>`<button class="chip" data-id="${x.id}" aria-pressed="${x.id===cur}">${esc(x.n)}</button>`).join('')});
}
function show(id){cur=id;store.set('miss',id);const x=M.find(m=>m.id===id)||M[0];chips();pic(x);rx(x)}
document.addEventListener('click',e=>{const c=e.target.closest('.chip');if(c)show(c.dataset.id)});

function tab(t){document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==t);document.dispatchEvent(new CustomEvent('tab',{detail:t}));try{if(location.hash!=='#'+t)history.replaceState(null,'','#'+t)}catch(e){}}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>tab(b.dataset.t));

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
  blocks.map((b,i)=>`<label class="block"><span class="t">${b.t}′</span><h3>${esc(b.n)}</h3><span style="display:flex;gap:10px;align-items:start;color:var(--ink);font-weight:400;font-size:16px"><input type="checkbox" data-b="${i}"> ${esc(b.h)}</span></label>`).join('');
}
$('#p-out').addEventListener('change',e=>{if(e.target.type==='checkbox')e.target.closest('.block').classList.toggle('done',e.target.checked)});
$('#p-go').onclick=buildPlan;
$('#p-save').onclick=()=>{if(!lastPlan)buildPlan();$('#l-focus').value=lastPlan.focus;$('#l-notes').value=`${$('#p-time').value} min plan at the ${where[lastPlan.w]}. `;tab('log');$('#l-notes').focus()};

const B=[[0,.58,.62,30,.5],[5,.53,.47,31,1],[10,.48,.33,32.5,1.8],[15,.43,.22,33.5,2.6],[20,.38,.14,34.5,3.4],[30,.30,.06,36.5,5],[40,.25,.03,38,6.5]];
function bench(h){h=Math.max(0,Math.min(40,h));let i=0;while(i<B.length-2&&B[i+1][0]<h)i++;const a=B[i],b=B[i+1],f=(h-a[0])/(b[0]-a[0]);return a.map((v,j)=>v+(b[j]-v)*f)}
function round(){
  const v=id=>+$(id).value||0,h=v('#r-hcp'),fn=Math.max(1,v('#r-firn')),bm=bench(h);
  const items=[
   {n:'Driving',k:'slice',s:(bm[1]-v('#r-fir')/fn)*fn*.3,d:`${v('#r-fir')}/${fn} fairways, typical ${Math.round(bm[1]*fn)}`},
   {n:'Approach',k:'fat',s:(bm[2]*18-v('#r-gir'))*.6,d:`${v('#r-gir')} greens, typical ${Math.round(bm[2]*18)}`},
   {n:'Putting',k:'lag',s:v('#r-putts')-bm[3],d:`${v('#r-putts')} putts, typical ${bm[3].toFixed(0)}`},
   {n:'Penalties',k:'slice',s:v('#r-pen')-bm[4],d:`${v('#r-pen')} penalty strokes, typical ${bm[4].toFixed(0)}`}].sort((a,b)=>b.s-a.s);
  const mx=Math.max(1,...items.map(i=>Math.abs(i.s)));const top=items[0];
  $('#r-title').textContent=top.s>0.4?`${top.n} cost you the most this round`:'Your round was on par with your handicap';
  $('#r-out').innerHTML=items.map(i=>`<div class="bar"><span>${i.n}</span><span class="tr"><span class="fl" style="display:block;width:${Math.abs(i.s)/mx*100}%;background:${i.s>0?'var(--flag)':'var(--deep)'}"></span></span><span class="v">${i.s>0?'−':'+'}${Math.abs(i.s).toFixed(1)}</span></div><div class="note" style="margin:-6px 0 8px">${esc(i.d)}</div>`).join('')+
  `<p class="note">Red bars are shots lost against the typical golfer at ${h} handicap; green bars are shots gained.</p>`+
  (top.s>0.4?`<div class="fix"><b>Next practice: ${top.n.toLowerCase()}</b>${top.n==='Putting'?'Spend half your next session on lag putting and 3-footers.':top.n==='Penalties'?'Pick safer targets off the tee and work on your curve so the misses stay in play.':top.n==='Approach'?'Clean contact first: strike drills before distance.':'Tighten your tee-shot dispersion with a fix for your stock miss.'}</div><div class="row"><button class="btn" id="r-go">Open the matching drills</button></div>`:'');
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

window.GC={M,show,tab,store,esc,addLog:(f,n)=>{log.unshift({d:new Date().toISOString().slice(0,10),f,r:2,n});store.set('log',log);drawLog()}};
show(cur);$('#p-focus').value=cur;buildPlan();round();drawLog();
const h=location.hash.slice(1);if(['fix','swing','plan','round','log'].includes(h))tab(h);
addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(['fix','swing','plan','round','log'].includes(t))tab(t)});
}
