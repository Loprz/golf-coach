// Swing analysis from MediaPipe pose landmarks (2D, normalized image coords).
// Pure functions so they can be tested without a camera.
export const L = {nose:0,ls:11,rs:12,le:13,re:14,lw:15,rw:16,lh:23,rh:24,lk:25,rk:26,la:27,ra:28};

const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const dist=(a,b,k)=>Math.hypot((a.x-b.x)*k,a.y-b.y);
const angAt=(a,b,c,k)=>{const v1=[(a.x-b.x)*k,a.y-b.y],v2=[(c.x-b.x)*k,c.y-b.y];const d=Math.hypot(...v1)*Math.hypot(...v2)||1;return Math.acos(Math.max(-1,Math.min(1,(v1[0]*v2[0]+v1[1]*v2[1])/d)))*180/Math.PI};

export function side(hand){ // lead/trail landmark ids for the golfer
  return hand==='left'
    ?{s:L.rs,e:L.re,w:L.rw,h:L.rh,a:L.ra,ts:L.ls,th:L.lh,ta:L.la}
    :{s:L.ls,e:L.le,w:L.lw,h:L.lh,a:L.la,ts:L.rs,th:L.rh,ta:L.ra};
}

export function points(lm){
  const sh=mid(lm[L.ls],lm[L.rs]),hip=mid(lm[L.lh],lm[L.rh]),hands=mid(lm[L.lw],lm[L.rw]);
  return {sh,hip,hands,nose:lm[L.nose]};
}

export function visible(lm,min=0.5){
  return [L.nose,L.ls,L.rs,L.lw,L.rw,L.lh,L.rh].every(i=>(lm[i].visibility??1)>=min);
}

// Find address, top, impact, finish indices in a sequence of frames [{lm}].
export function phases(frames,k=1){
  const n=frames.length;if(n<8)return null;
  const P=frames.map(f=>points(f.lm));
  const y=P.map((p,i)=>{let s=0,c=0;for(let j=Math.max(0,i-1);j<=Math.min(n-1,i+1);j++){s+=P[j].hands.y;c++}return s/c});
  const T=P.map(p=>dist(p.sh,p.hip,k)||0.2);
  let top=-1,best=Infinity;
  // top = highest hands within the first hands-above-shoulders episode (the finish is a later episode)
  for(let i=1;i<n-2;i++){
    const high=y[i]<P[i].sh.y+0.05*T[i];
    if(high&&y[i]<best){best=y[i];top=i}
    else if(!high&&top>=0&&y[i]>P[i].hip.y-0.15*T[i])break;
  }
  if(top<0)return null;
  // address: walk back from top until the hands are low (near hip level), then back while still
  let a=top;while(a>0&&y[a]<P[a].hip.y-0.15*T[a])a--;
  const spd=i=>i>0?dist(P[i].hands,P[i-1].hands,k)/T[i]:0;
  while(a>0&&spd(a)>=0.03)a--; // last still frame before the takeaway
  if(top-a<2)return null;
  const A=P[a].hands;
  // impact: after top, hands back near the address position (closest point in the low zone)
  let imp=-1,bd=Infinity;
  for(let i=top+1;i<n;i++){
    if(y[i]>=A.y-0.25*T[a]){const d=dist(P[i].hands,A,k);if(d<bd){bd=d;imp=i}}
    else if(imp>=0)break;
  }
  if(imp<0)return null;
  let fin=imp,fy=Infinity;for(let i=imp+1;i<n;i++)if(y[i]<fy){fy=y[i];fin=i}
  if(fin===imp)fin=Math.min(n-1,imp+3);
  return {address:a,top,impact:imp,finish:fin};
}


// Which body parts the camera can't see (for live feedback).
export function missing(lm,min=0.5){
  const parts={head:[L.nose],shoulders:[L.ls,L.rs],hands:[L.lw,L.rw],hips:[L.lh,L.rh],feet:[L.la,L.ra]},out=[];
  for(const [k,ids] of Object.entries(parts))if(ids.some(i=>(lm[i].visibility??1)<min))out.push(k);
  return out}

// Hand-held phones drift, tilt and zoom. Re-express every frame relative to the feet:
// translate so the (smoothed) ankle midpoint stays where it was at the start, and rescale
// so the (smoothed) shin length stays constant. Feet barely move in a golf swing.
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]};
export function stabilize(frames,k=1){
  const n=frames.length;if(n<5)return frames;
  const ank=frames.map(f=>mid(f.lm[L.la],f.lm[L.ra])),feetOK=frames.map(f=>((f.lm[L.la].visibility??1)>.4)&&((f.lm[L.ra].visibility??1)>.4));
  if(feetOK.filter(Boolean).length<n*.6)return frames;          // can't see the feet: leave as is
  const shin=frames.map(f=>(dist(f.lm[L.lk],f.lm[L.la],k)+dist(f.lm[L.rk],f.lm[L.ra],k))/2);
  const W=4,sm=(arr,i)=>arr.slice(Math.max(0,i-W),Math.min(n,i+W+1));
  const ax=ank.map((_,i)=>med(sm(ank,i).map(p=>p.x))),ay=ank.map((_,i)=>med(sm(ank,i).map(p=>p.y))),sh=shin.map((_,i)=>med(sm(shin,i)));
  const X0=ax[0],Y0=ay[0],S0=med(sh)||1;
  return frames.map((f,i)=>{const sc=S0/(sh[i]||S0);
    return {...f,lm:f.lm.map(p=>({...p,x:X0+(p.x-ax[i])*sc,y:Y0+(p.y-ay[i])*sc}))}})}

const R=v=>Math.round(v*100)/100;

// Body turn at the top from MediaPipe world landmarks (metres, hip-centred, 3D).
// Pose2Par-style metrics: shoulder turn, hip (pelvis) turn and X-factor (shoulders minus hips),
// each the change in the line's direction in the horizontal plane from address to the top.
// One camera, so depth is estimated: good for comparing your own swings, not lab-grade.
export function turn3d(frames,ph){
  const avg=c=>{const ws=[c-1,c,c+1].map(i=>frames[i]&&frames[i].wl).filter(Boolean);if(!ws.length)return null;
    return ws[0].map((_,j)=>({x:ws.reduce((s,w)=>s+w[j].x,0)/ws.length,z:ws.reduce((s,w)=>s+w[j].z,0)/ws.length}))};
  const A=avg(ph.address),Tp=avg(ph.top);if(!A||!Tp)return null;
  const yaw=(w,i,j)=>Math.atan2(w[j].z-w[i].z,w[j].x-w[i].x)*180/Math.PI,wrap=d=>((d%360)+540)%360-180;
  const sh=Math.abs(wrap(yaw(Tp,L.ls,L.rs)-yaw(A,L.ls,L.rs))),hp=Math.abs(wrap(yaw(Tp,L.lh,L.rh)-yaw(A,L.lh,L.rh)));
  return {shoulderTurn:Math.round(sh),hipTurn:Math.round(hp),xFactor:Math.round(sh-hp)};
}

// Measurements and faults. view: 'face' | 'dtl'. hand: 'right' | 'left'. k: image width/height.
export function analyze(frames,{view='face',hand='right',k=1,handheld=false}={}){
  if(handheld)frames=stabilize(frames,k);
  const ph=phases(frames,k);if(!ph)return {ok:false,reason:'Could not find a full swing. Make sure your whole body is in frame from address to finish.'};
  const S=side(hand),F=i=>frames[i].lm,P=i=>points(F(i));
  const a=P(ph.address),t=P(ph.top),im=P(ph.impact),f=P(ph.finish);
  const T=dist(a.sh,a.hip,k)||0.2;
  const m={},faults=[],good=[];
  const add=(cond,flt,ok)=>{if(cond)faults.push(flt);else if(ok)good.push(ok)};
  const downFrames=ph.impact-ph.top;
  m.downswingFrames=downFrames;
  m.headLift=R((a.nose.y-im.nose.y)/T); // + = head rose by impact
  if(view==='face'){
    const dir=Math.sign((F(ph.address)[S.s].x-F(ph.address)[S.ts].x))||1; // toward target in image
    m.headSway=R((a.nose.x-t.nose.x)*k*dir/T);        // + = moved away from target in backswing
    m.hipSway=R((a.hip.x-t.hip.x)*k*dir/T);
    m.hipShift=R((im.hip.x-a.hip.x)*k*dir/T);          // + = toward target at impact
    const leadA=F(ph.finish)[S.a],trailA=F(ph.finish)[S.ta];
    const span=Math.abs(leadA.x-trailA.x)||0.01;
    m.finishBalance=R(((f.hip.x-trailA.x)*dir)/span);  // 1 = over lead foot, 0 = over trail foot
    const w0=dist(F(ph.address)[L.ls],F(ph.address)[L.rs],k),w1=dist(F(ph.top)[L.ls],F(ph.top)[L.rs],k);
    m.shoulderWidthAtTop=R(w1/(w0||1));                // lower = more turn
    m.leadArmAtTop=Math.round(angAt(F(ph.top)[S.s],F(ph.top)[S.e],F(ph.top)[S.w],k));
    add(m.headSway>0.3,{id:'sway',miss:'fat',title:'Head sways off the ball',why:`Your head moved ${m.headSway} torso-lengths away from the target in the backswing. That moves the low point back.`,fix:'Turn around a steady head; feel your trail hip turn behind you instead of sliding.'},'Head stays steady in the backswing');
    add(m.hipShift<0.05,{id:'hangback',miss:'fat',title:'Weight hangs back at impact',why:'Your hips did not shift toward the target by impact, a common cause of fat and thin strikes.',fix:'Start the downswing with a small bump of the lead hip toward the target.'},'Hips shift toward the target through impact');
    add(m.finishBalance<0.6,{id:'finish',miss:'thin',title:'Finish on the back foot',why:'At the finish your hips were closer to your trail foot than your lead foot.',fix:'Hold every finish for three seconds, belt buckle at the target, trail heel up.'},'Balanced finish on the lead side');
    add(m.headLift>0.12,{id:'lift',miss:'top',title:'Head rises before impact',why:`Your head rose ${m.headLift} torso-lengths between address and impact.`,fix:'Keep your chest over the ball until the hands pass your lead thigh.'},'Head height holds through impact');
    add(m.shoulderWidthAtTop>0.8,{id:'turn',miss:'push',title:'Short shoulder turn',why:'Your shoulders barely narrowed from this angle, so the turn looks limited.',fix:'Feel your lead shoulder turn under your chin at the top.'},'Full shoulder turn');
    if(m.leadArmAtTop<145)faults.push({id:'arm',miss:'thin',title:'Lead arm bends a lot at the top',why:`Your lead arm is about ${m.leadArmAtTop}° at the top (straight is 180°).`,fix:'Make a slightly shorter backswing with a wider, straighter lead arm.',minor:true});
  }else{
    const dir=Math.sign(a.hands.x-a.hip.x)||1;          // toward the ball in image
    // Early extension: hip movement toward the ball, measured against the mid-ankle point
    // (as in arXiv 2611.11515) so camera drift doesn't count. That study found a median of
    // ~0.033 body heights at impact for early extenders vs ~0.003 for other amateurs; with a
    // torso of ~0.30 body heights that is ~0.11 vs ~0.01 torso-lengths, so we flag above 0.06.
    const ankX=i=>{const l=F(i),ok=[L.la,L.ra].every(j=>(l[j].visibility??1)>=0.5);return ok?(l[L.la].x+l[L.ra].x)/2:null};
    const a0=ankX(ph.address),a1=ankX(ph.impact),useAnk=a0!=null&&a1!=null;
    m.earlyExtension=R(((im.hip.x-(useAnk?a1:0))-(a.hip.x-(useAnk?a0:0)))*k*dir/T); // + = hips moved toward the ball
    const spine=p=>Math.atan2(Math.abs(p.sh.x-p.hip.x)*k,p.hip.y-p.sh.y)*180/Math.PI;
    m.spineAddress=Math.round(spine(a));m.spineImpact=Math.round(spine(im));
    m.postureLoss=m.spineAddress-m.spineImpact;           // + = stood up
    m.headToBall=R((im.nose.x-a.nose.x)*k*dir/T);
    // hand path at shoulder height: backswing vs downswing
    const cross=(from,to,step)=>{for(let i=from;i!==to;i+=step){const p=P(i),q=P(i+step);if((p.hands.y-p.sh.y)*(q.hands.y-q.sh.y)<=0)return i}return -1};
    const bi=cross(ph.address,ph.top,1),di=cross(ph.top,ph.impact,1);
    if(bi>=0&&di>=0){m.pathDiff=R((P(di).hands.x-P(bi).hands.x)*k*dir/T)}
    add(m.earlyExtension>0.06,{id:'ee',miss:'thin',title:'Early extension',why:`Your hips moved ${m.earlyExtension} torso-lengths toward the ball by impact, crowding the arms. Golfers who keep their depth move about 0.01.`,fix:'Keep your backside on an imaginary wall behind you through impact.'},'Hips keep their depth through impact');
    add(m.postureLoss>8,{id:'posture',miss:'thin',title:'Standing up through impact',why:`Your spine went from ${m.spineAddress}° to ${m.spineImpact}° of forward bend.`,fix:'Feel your chest stay down and pointed at the ball through impact.'},'Posture holds through impact');
    add(m.headToBall>0.1,{id:'lunge',miss:'shank',title:'Moving toward the ball',why:'Your head moved toward the ball in the downswing, a common shank cause.',fix:'Stay in your heels; feel the head move slightly away from the ball through impact.'});
    if(m.pathDiff!==undefined){
      add(m.pathDiff>0.08,{id:'ott',miss:'slice',title:'Over the top',why:`Coming down, your hands were ${m.pathDiff} torso-lengths outside where they went back. That steers the club out-to-in.`,fix:'Let the trail elbow drop toward your trail hip to start the downswing.'},'Hands come down on or inside the backswing path');
      add(m.pathDiff<-0.2,{id:'stuck',miss:'push',title:'Hands stuck too far inside',why:'Your hands dropped well inside the backswing path, which can push or hook the ball.',fix:'Keep the body turning so the arms can stay in front of your chest.'});
    }
  }
  const t3=turn3d(frames,ph);if(t3)Object.assign(m,t3);
  const hh=handheld?'Hand-held: measured against your feet, so small camera shake is mostly removed, but numbers are rougher than from a propped-up phone. ':'';
  const warn=hh+(downFrames<3?`Only ${downFrames} frame${downFrames===1?'':'s'} caught the downswing, so impact may be off. Slow-motion clips give better results.`:'');
  const next=view==='face'
    ?{view:'dtl',why:'Film from behind your hands, looking down the target line, to check swing path and posture.'}
    :{view:'face',why:'Film face-on to check weight shift, head movement and your finish.'};
  return {ok:true,ph,m,faults,good,warn,next};
}
