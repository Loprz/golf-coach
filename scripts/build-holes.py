# Build sites/valley-oaks-holes.json from an Overpass API export of the course:
#   [out:json];(nwr["golf"](36.305,-119.405,36.335,-119.37);nwr["natural"="water"](36.305,-119.405,36.335,-119.37););out geom tags;
# Usage: python3 scripts/build-holes.py export.json sites/valley-oaks-holes.json
import json,math,sys
src,out=sys.argv[1],sys.argv[2]
E=json.load(open(src))['elements']
LAT0=36.32;KX=111320*math.cos(math.radians(LAT0));KY=110540
def xy(p):return ((p[1]+119.383)*KX,(p[0]-LAT0)*KY)
def geom(e):
  if e['type']=='node':return [[e['lat'],e['lon']]]
  if 'geometry' in e:return [[g['lat'],g['lon']] for g in e['geometry']]
  if 'members' in e:
    pts=[]
    for m in e['members']:
      if m.get('role')=='outer' and 'geometry' in m:pts+= [[g['lat'],g['lon']] for g in m['geometry']]
    return pts
  return []
def d(a,b):ax,ay=xy(a);bx,by=xy(b);return math.hypot(ax-bx,ay-by)
def dseg(p,a,b):
  px,py=xy(p);ax,ay=xy(a);bx,by=xy(b);vx,vy=bx-ax,by-ay;L=vx*vx+vy*vy
  t=0 if L==0 else max(0,min(1,((px-ax)*vx+(py-ay)*vy)/L));return math.hypot(px-ax-t*vx,py-ay-t*vy)
def dline(p,line):return min(dseg(p,line[i],line[i+1]) for i in range(len(line)-1))
def cen(g):return [sum(p[0] for p in g)/len(g),sum(p[1] for p in g)/len(g)]
def inside(p,poly):
  x,y=xy(p);c=False;P=[xy(q) for q in poly]
  for i in range(len(P)):
    x1,y1=P[i];x2,y2=P[i-1]
    if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1:c=not c
  return c
R=lambda g:[[round(a,6),round(b,6)] for a,b in g]
feat=lambda k:[e for e in E if e['tags'].get('golf')==k]
greens=[geom(e) for e in feat('green')];pins=[(e['tags'].get('ref'),geom(e)[0]) for e in feat('pin')]
tees=[geom(e) for e in feat('tee')];bunk=[geom(e) for e in feat('bunker')]
water=[geom(e) for e in E if e['tags'].get('natural')=='water' or e['tags'].get('golf')=='water_hazard']
fair=[geom(e) for e in feat('fairway')]
nines={}
for h in feat('hole'):
  t=h['tags'];line=geom(h);end=line[-1];start=line[0]
  g=[x for x in greens if inside(end,x) or min(d(end,q) for q in x)<12]
  green=min(g,key=lambda x:d(end,cen(x))) if g else None
  pc=[p for r,p in pins if r==t['ref'] and d(end,p)<70]
  pin=min(pc,key=lambda p:d(end,p)) if pc else None
  ctr=cen(green) if green else (pin or end)
  if green and not inside(ctr,green):ctr=end
  tb=[cen(x) for x in tees if d(start,cen(x))<45]
  near=lambda polys,m:[R(x) for x in polys if len(x)>2 and min(dline(q,line+[ctr]) for q in x)<m]
  hole={'n':int(t['ref']),'par':int(t['par']),'line':R(line),'center':R([ctr])[0],'green':R(green) if green else None,
    'tees':R(tb),'bunkers':near(bunk,45),'water':near(water,55),'fairways':near(fair,30)}
  hole['yards']=round(sum(d(line[i],line[i+1]) for i in range(len(line)-1))/0.9144)
  nines.setdefault(t['golf:course:name'].replace(' 9',''),[]).append(hole)
for k in nines:nines[k].sort(key=lambda h:h['n'])
res={'name':'Valley Oaks Golf Course','city':'Visalia, CA','source':'© OpenStreetMap contributors (ODbL)','fetched':'2026-12-20',
 'combos':[['Valley','Oaks'],['Oaks','Lakes'],['Lakes','Valley']],'nines':nines}
json.dump(res,open(out,'w'),separators=(',',':'))
for k,v in nines.items():
  print(k,'par',sum(h['par'] for h in v),'yds',sum(h['yards'] for h in v),[(h['n'],h['par'],h['yards'],'G' if h['green'] else '-',len(h['bunkers']),len(h['water']),len(h['tees'])) for h in v])
