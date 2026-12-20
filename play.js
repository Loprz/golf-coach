// Play: on-course GPS yardages and a caddie for Valley Oaks.
// Hole maps come from OpenStreetMap (sites/valley-oaks-holes.json, built by scripts/build-holes.py).
// The caddie turns distance into a club using the player's own carries, today's wind and air,
// the change in elevation, and the way their shots usually miss.
import * as weather from './weather.js';
import * as phys from './shotphys.js';

const $ = s => document.querySelector(s);
const G = window.GC, store = G.store, esc = G.esc;
const YD = 0.9144, R = 6371008.8, rad = Math.PI / 180;
const IMG = { url: 'https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/3692/{z}/{y}/{x}', z: 18 };
const CLUBS = ['Driver', '3 wood', '5 wood', 'Hybrid', '4 iron', '5 iron', '6 iron', '7 iron', '8 iron', '9 iron', 'PW', 'GW', 'SW', 'LW'];
// Typical carries for a mid-handicap golfer, used only until the player has their own numbers.
const TYPICAL = { Driver: 220, '3 wood': 200, '5 wood': 185, Hybrid: 175, '4 iron': 168, '5 iron': 160, '6 iron': 150, '7 iron': 140, '8 iron': 130, '9 iron': 120, PW: 110, GW: 95, SW: 80, LW: 65 };
const ROLL = c => c === 'Driver' ? 20 : /wood/.test(c) ? 14 : c === 'Hybrid' ? 10 : /iron/.test(c) ? 6 : 3;
const RIGHT_MISS = { slice: 'slice', push: 'push', shank: 'shank' }, LEFT_MISS = { hook: 'hook', pull: 'pull' };

let data = null, combo = store.get('play-combo', 0), hi = store.get('play-hole', 0), flag = store.get('play-flag', 'middle');
let gps = null, watch = null, pretend = null, aim = null, wx = null, wxAt = 0, air = null, lock = null, autoNote = '';
const elevCache = {};

// ---------- geometry ----------
const dist = (a, b) => { const x = (b[1] - a[1]) * rad * Math.cos((a[0] + b[0]) / 2 * rad), y = (b[0] - a[0]) * rad; return Math.hypot(x, y) * R };
const bearing = (a, b) => { const y = Math.sin((b[1] - a[1]) * rad) * Math.cos(b[0] * rad), x = Math.cos(a[0] * rad) * Math.sin(b[0] * rad) - Math.sin(a[0] * rad) * Math.cos(b[0] * rad) * Math.cos((b[1] - a[1]) * rad); return (Math.atan2(y, x) / rad + 360) % 360 };
const yd = m => Math.round(m / YD);
function frame(o) { // local metres around o: x east, y north
  const k = Math.cos(o[0] * rad) * rad * R, j = rad * R;
  return { to: p => [(p[1] - o[1]) * k, (p[0] - o[0]) * j], from: q => [o[0] + q[1] / j, o[1] + q[0] / k] };
}
function inside(p, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c } return c }

const holes = () => { const [a, b] = data.combos[combo]; return [...data.nines[a].map(h => ({ ...h, nine: a })), ...data.nines[b].map(h => ({ ...h, nine: b }))] };
const hole = () => holes()[hi];
const teeOf = h => h.tees[0] || h.line[0];
const onCourse = p => p && data && dist(p, data.nines.Oaks[0].center) < 2500;
const me = () => pretend || (gps && onCourse([gps.lat, gps.lon]) ? [gps.lat, gps.lon] : teeOf(hole()));

// front, middle and back of the green along the line from p to its centre
function greenDist(h, p) {
  const c = h.center, mid = dist(p, c);
  if (!h.green) return { front: mid - 13, mid, back: mid + 13, est: true };
  const F = frame(p), P = h.green.map(F.to), C = F.to(c), L = Math.hypot(C[0], C[1]) || 1, u = [C[0] / L, C[1] / L];
  const hits = [];
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const a = P[j], b = P[i], e = [b[0] - a[0], b[1] - a[1]], den = u[0] * e[1] - u[1] * e[0];
    if (Math.abs(den) < 1e-9) continue;
    const t = (a[0] * e[1] - a[1] * e[0]) / den, s = (a[0] * u[1] - a[1] * u[0]) / den;
    if (s >= 0 && s <= 1 && t > 0) hits.push(t);
  }
  if (hits.length < 2) return { front: mid - 13, mid, back: mid + 13, est: true };
  return { front: Math.min(...hits), mid, back: Math.max(...hits), est: false };
}
const target = (g) => flag === 'front' ? (g.front + g.mid) / 2 : flag === 'back' ? (g.mid + g.back) / 2 : g.mid;

// bunkers and water near the line from p toward the green
function hazards(h, p, toward, reach) {
  const F = frame(p), T = F.to(toward), L = Math.hypot(T[0], T[1]) || 1, u = [T[0] / L, T[1] / L], out = [];
  const scan = (poly, kind) => {
    const P = poly.map(F.to), al = [], ac = [];
    for (const q of P) { const a = q[0] * u[0] + q[1] * u[1], c = q[0] * u[1] - q[1] * u[0]; if (a > -5 && a < reach + 25 && Math.abs(c) < 32) { al.push(a); ac.push(c) } }
    if (!al.length) return;
    const lo = Math.max(0, Math.min(...al)), hi2 = Math.max(...al); if (hi2 < 8) return;
    const left = ac.some(c => c < -3), right = ac.some(c => c > 3), crosses = (left && right) || inside([0, 0], P) || ac.some(c => Math.abs(c) < 4);
    const avg = ac.reduce((s, c) => s + c, 0) / ac.length;
    out.push({ kind, poly, reach: lo, carry: hi2, side: crosses ? 'line' : avg > 0 ? 'right' : 'left', off: Math.min(...ac.map(Math.abs)) });
  };
  h.bunkers.forEach(b => scan(b, 'Bunker')); h.water.forEach(w => scan(w, 'Water'));
  return out.sort((a, b) => a.reach - b.reach);
}

// ---------- the player's own numbers ----------
function bag() {
  const shots = store.get('shots', []), by = {}, mine = store.get('carries', {});
  for (const s of shots) {
    const t = s['x-toptracer'] || {}, gc = s['x-golfcoach'] || {}, c = t.club; if (!c) continue;
    const carry = gc.physics && gc.physics.standard_carry_yd || s.BallData && s.BallData.CarryDistance; if (!carry) continue;
    const side = gc.hand === 'left' ? -1 : 1;
    (by[c] = by[c] || { carries: [], off: [] }).carries.push(carry);
    if (t.offline_yd != null) by[c].off.push(t.offline_yd * side);
  }
  const med = a => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2 };
  const allOff = Object.values(by).flatMap(b => b.off);
  return CLUBS.map(c => {
    const b = by[c], m = mine[c];
    if (m === 0) return null; // not in the bag
    const carry = m || (b ? med(b.carries) : TYPICAL[c]);
    return { c, carry: Math.round(carry), src: m ? 'you' : b ? `${b.carries.length} shot${b.carries.length > 1 ? 's' : ''}` : 'typical',
      off: b && b.off.length >= 3 ? b.off.reduce((s, x) => s + x, 0) / b.off.length : null, n: b ? b.off.length : 0 };
  }).filter(Boolean).map((x, _, all) => ({ ...x, allOff: allOff.length >= 5 ? allOff.reduce((s, v) => s + v, 0) / allOff.length : null }));
}

// ---------- conditions ----------
async function conditions(p) {
  if (!wx || Date.now() - wxAt > 15 * 60e3) {
    try { wx = await weather.current(p[0], p[1]); wxAt = Date.now() } catch (e) { console.warn('weather', e) }
    try { await phys.load(); air = phys.airEffect(wx) } catch (e) { air = null }
  }
}
async function elevations(pts) {
  const key = q => q[0].toFixed(4) + ',' + q[1].toFixed(4), need = pts.filter(q => elevCache[key(q)] == null);
  if (need.length) try {
    const r = await fetch('https://api.open-meteo.com/v1/elevation?latitude=' + need.map(q => q[0].toFixed(5)).join(',') + '&longitude=' + need.map(q => q[1].toFixed(5)).join(','));
    const j = await r.json(); need.forEach((q, i) => elevCache[key(q)] = j.elevation[i]);
  } catch (e) { return pts.map(() => null) }
  return pts.map(q => elevCache[key(q)]);
}

// ---------- caddie ----------
function playsLike(d, head, rise) {
  const parts = []; let t = d;
  if (wx && head) {
    const r = weather.relative(wx, head), w = r.head > 0 ? d * r.head * 0.01 : d * r.head * 0.005;
    if (Math.abs(w) >= 1) { t += w; parts.push([`${Math.round(Math.abs(r.head))} mph ${r.head > 0 ? 'into you' : 'behind you'}`, w]) }
  }
  if (wx) {
    let a = air && air.base ? -d * air.yards / air.base : -d * (0.0008 * (wx.tempC * 9 / 5 + 32 - 70) + 0.00006 * (wx.elevation || 0) * 3.28);
    if (Math.abs(a) >= 1) { t += a; parts.push([a < 0 ? 'warm air' : 'cool, heavy air', a]) }
  }
  if (rise != null && Math.abs(rise) >= 2) { t += rise; parts.push([rise > 0 ? 'uphill' : 'downhill', rise]) }
  return { t, parts };
}

function advise(h, p) {
  const g = greenDist(h, p), tgt = target(g), clubs = bag(), long = clubs[0];
  const head = bearing(p, h.center), cross = wx ? weather.relative(wx, head).cross : 0;
  return { g, tgt, clubs, head, cross, long, haz: hazards(h, p, h.center, Math.max(tgt, long ? (long.carry + 40) * YD : 0)) };
}

function pickClub(A, rise) {
  const { tgt, clubs, haz } = A, d = tgt / YD, pl = playsLike(d, A.head, rise), need = pl.t;
  if (!clubs.length) return null;
  // today's conditions stretch or shrink every club by the same factor
  const k = need / d, today = c => c.carry / k, longest = clubs[0];
  if (need <= longest.carry + 6) {
    // shortest club that carries to the target (allow 3 yd short); else the longest
    const ok = clubs.filter(c => c.carry >= need - 3);
    const club = ok.length ? ok[ok.length - 1] : longest;
    return { kind: 'approach', club, need, pl, k };
  }
  // can't reach: the longest club whose landing zone is clear of trouble on the line
  const zone = c => [today(c) - 8, today(c) + ROLL(c.c) + 5];
  const blocks = c => { const [lo, hiZ] = zone(c); return haz.find(z => (z.side === 'line' || z.off < 14) && yd(z.reach) <= hiZ && yd(z.carry) >= lo) };
  let club = clubs.slice(0, 6).find(c => !blocks(c)) || longest;
  return { kind: 'layup', club, need, pl, k, today: Math.round(today(club)), leaves: Math.round(d - today(club) - ROLL(club.c)),
    skipped: club !== longest ? { club: longest, haz: blocks(longest) } : null };
}

function aimLine(A, pick) {
  const c = pick.club, d = c.carry, bits = [];
  let off = 0; // yards right of the target (+) / left (−) to aim
  const drift = -A.cross * 0.8 * d / 150; // wind from the right pushes the ball left, so aim right
  if (Math.abs(drift) >= 3) { off += -drift; bits.push(`${Math.round(Math.abs(A.cross))} mph wind from the ${A.cross > 0 ? 'right' : 'left'}`) }
  const avg = c.off != null ? c.off : c.allOff;
  const missId = store.get('miss', '');
  if (avg != null && Math.abs(avg) >= 4) { off -= Math.max(-20, Math.min(20, avg)); bits.push(`your ${c.off != null ? c.c : ''} shots finish ${Math.round(Math.abs(avg))} yd ${avg > 0 ? 'right' : 'left'} on average`.replace('your  shots', 'your shots')) }
  let favor = '';
  if (avg == null) favor = RIGHT_MISS[missId] ? 'left' : LEFT_MISS[missId] ? 'right' : '';
  const o = Math.round(off);
  const text = Math.abs(o) >= 3 ? `Aim ${Math.abs(o)} yd ${o > 0 ? 'right' : 'left'} of ${pick.kind === 'approach' ? 'the flag' : 'your line'}` : `Aim ${pick.kind === 'approach' ? 'at the flag' : 'down your line'}`;
  return { o, text, why: bits, favor, missId };
}

// ---------- map ----------
function drawMap(h, p, A) {
  const box = $('#pl-map'), W = box.clientWidth || 340, H = box.clientHeight || 420;
  const F = frame(h.center), tee = F.to(teeOf(h)), u0 = [-tee[0], -tee[1]], L = Math.hypot(...u0) || 1, u = [u0[0] / L, u0[1] / L], r = [u[1], -u[0]];
  const S = q => { const v = F.to(q); return [v[0] * r[0] + v[1] * r[1], -(v[0] * u[0] + v[1] * u[1])] }; // screen metres
  const pts = [...h.line, teeOf(h), h.center, ...(h.green || []), ...A.haz.flatMap(z => z.poly)].map(S);
  const P = S(p); if (Math.hypot(P[0], P[1]) < 700) pts.push(P);
  let x0 = Math.min(...pts.map(q => q[0])) - 30, x1 = Math.max(...pts.map(q => q[0])) + 30, y0 = Math.min(...pts.map(q => q[1])) - 30, y1 = Math.max(...pts.map(q => q[1])) + 30;
  const asp = W / H; let w = x1 - x0, hh = y1 - y0;
  if (w / hh < asp) { const nw = hh * asp; x0 -= (nw - w) / 2; w = nw } else { const nh = w / asp; y0 -= (nh - hh) / 2; hh = nh }
  const px = w / W; // metres per CSS pixel
  // imagery tiles under the rotated hole
  const corners = [[x0, y0], [x0 + w, y0], [x0, y0 + hh], [x0 + w, y0 + hh]].map(([sx, sy]) => F.from([r[0] * sx - u[0] * sy, r[1] * sx - u[1] * sy]));
  const z = IMG.z, n = 2 ** z, tx = lon => (lon + 180) / 360 * n, ty = lat => (1 - Math.log(Math.tan(lat * rad) + 1 / Math.cos(lat * rad)) / Math.PI) / 2 * n;
  const lon = q => (q / n) * 360 - 180, lat = q => Math.atan(Math.sinh(Math.PI * (1 - 2 * q / n))) / rad;
  const X0 = Math.floor(Math.min(...corners.map(c => tx(c[1])))), X1 = Math.floor(Math.max(...corners.map(c => tx(c[1])))), Y0 = Math.floor(Math.min(...corners.map(c => ty(c[0])))), Y1 = Math.floor(Math.max(...corners.map(c => ty(c[0]))));
  let tiles = '';
  if ((X1 - X0 + 1) * (Y1 - Y0 + 1) <= 48) for (let X = X0; X <= X1; X++) for (let Y = Y0; Y <= Y1; Y++) {
    const a = F.to([lat(Y), lon(X)]), b = F.to([lat(Y + 1), lon(X + 1)]);
    tiles += `<image href="${IMG.url.replace('{z}', z).replace('{y}', Y).replace('{x}', X)}" x="${a[0].toFixed(2)}" y="${(-a[1]).toFixed(2)}" width="${(b[0] - a[0] + .3).toFixed(2)}" height="${(a[1] - b[1] + .3).toFixed(2)}" preserveAspectRatio="none"/>`;
  }
  const M = `matrix(${r[0]} ${-u[0]} ${-r[1]} ${u[1]} 0 0)`; // local (east, −north) → screen
  const poly = (g, cls) => `<polygon class="${cls}" points="${g.map(q => { const v = F.to(q); return v[0].toFixed(1) + ',' + (-v[1]).toFixed(1) }).join(' ')}"/>`;
  const hz = new Set(A.haz.map(z => z.poly));
  const C = S(h.center);
  const lbl = (q, t, cls = '') => `<g class="lbl ${cls}" transform="translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})"><rect x="${-(t.length * 4.6 + 8) * px}" y="${-11 * px}" width="${(t.length * 9.2 + 16) * px}" height="${22 * px}" rx="${11 * px}"/><text y="${5 * px}" font-size="${14 * px}">${esc(t)}</text></g>`;
  const Tt = S(teeOf(h));
  let over = `<path class="hline" d="M${h.line.map(S).map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L')} L${C[0].toFixed(1)} ${C[1].toFixed(1)}" stroke-width="${2 * px}"/><circle class="teept" cx="${Tt[0]}" cy="${Tt[1]}" r="${5 * px}" stroke-width="${2 * px}"/>`;
  // line of play: you → aim point → green, or you → green
  if (aim) { const Q = S(aim); over += `<path class="shot" d="M${P} L${Q} L${C}" stroke-width="${2.5 * px}"/>` + `<circle class="aimpt" cx="${Q[0]}" cy="${Q[1]}" r="${8 * px}" stroke-width="${2.5 * px}"/>` + lbl([(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], yd(dist(p, aim)) + '') + lbl([(Q[0] + C[0]) / 2, (Q[1] + C[1]) / 2], yd(dist(aim, h.center)) + '') }
  else over += `<path class="shot" d="M${P} L${C}" stroke-width="${2.5 * px}"/>`;
  A.haz.forEach(zz => { const pts2 = zz.poly.map(S), c = pts2.reduce((s, q) => [s[0] + q[0] / pts2.length, s[1] + q[1] / pts2.length], [0, 0]); over += lbl(c, `${yd(zz.reach)}${zz.carry - zz.reach > 5 ? '–' + yd(zz.carry) : ''}`, zz.kind === 'Water' ? 'wat' : 'sand') });
  over += `<circle class="pin" cx="${C[0]}" cy="${C[1]}" r="${5 * px}"/><path class="flagp" d="M${C[0]} ${C[1]}v${-26 * px}l${14 * px} ${5 * px}l${-14 * px} ${5 * px}" stroke-width="${2 * px}"/>`;
  over += `<circle class="you" cx="${P[0]}" cy="${P[1]}" r="${9 * px}" stroke-width="${3 * px}"/>`;
  if (gps && !pretend && onCourse([gps.lat, gps.lon]) && gps.acc > 8) over += `<circle class="acc" cx="${P[0]}" cy="${P[1]}" r="${gps.acc}"/>`;
  box.innerHTML = `<svg viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${hh.toFixed(1)}" role="img" aria-label="Map of hole ${h.n}. Tap to measure to a spot.">` +
    `<rect x="${x0}" y="${y0}" width="${w}" height="${hh}" class="bg"/><g transform="${M}">${tiles}` +
    (h.fairways || []).map(g => poly(g, 'fw')).join('') + (h.green ? poly(h.green, 'gr') : '') +
    h.bunkers.map(g => poly(g, hz.has(g) ? 'bk on' : 'bk')).join('') + h.water.map(g => poly(g, hz.has(g) ? 'wa on' : 'wa')).join('') +
    `</g>${over}</svg>`;
  box._inv = (cx, cy) => { const svg = box.firstChild, m = svg.getScreenCTM().inverse(), pt = new DOMPoint(cx, cy).matrixTransform(m); return F.from([r[0] * pt.x - u[0] * pt.y, r[1] * pt.x - u[1] * pt.y]) };
}

// ---------- render ----------
let lastSay = '';
async function render(fetchMore = true) {
  if (!data) return;
  const list = holes(); hi = Math.max(0, Math.min(list.length - 1, hi));
  const h = hole(), p = me(), A = advise(h, p);
  $('#pl-hole').textContent = `Hole ${hi + 1}`;
  $('#pl-meta').textContent = `${h.nine} ${h.n} · Par ${h.par} · about ${h.yards} yd`;
  $('#pl-prev').disabled = hi === 0; $('#pl-next').disabled = hi === list.length - 1;
  const g = A.g, f = v => (g.est ? '≈' : '') + yd(v);
  $('#pl-f').textContent = f(g.front); $('#pl-m').textContent = yd(g.mid); $('#pl-b').textContent = f(g.back);
  document.querySelectorAll('#pl-flag button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === flag));
  // status line
  const st = $('#pl-status');
  if (pretend) st.textContent = 'Measuring from the spot you chose. Tap "Use my location" or "Back to tee" to reset.';
  else if (gps && onCourse([gps.lat, gps.lon])) st.textContent = `Live GPS, accurate to about ${yd(gps.acc)} yd.${autoNote ? ' ' + autoNote : ''}`;
  else if (gps) st.textContent = "You're not at Valley Oaks, so distances are from the tee. Tap the map to measure anywhere.";
  else st.textContent = 'Distances from the tee. Turn on your location on the course, or tap the map to measure to a spot.';
  $('#pl-here').hidden = !aim; $('#pl-reset').hidden = !pretend;
  $('#pl-gps').textContent = watch != null ? 'Location on' : 'Use my location'; $('#pl-gps').setAttribute('aria-pressed', watch != null);
  if (!g.est) $('#pl-greennote').textContent = ''; else $('#pl-greennote').textContent = "This green isn't outlined on the map yet, so front and back are estimates (±14 yd).";

  // hazards card
  const hz = A.haz.filter(z => z.carry > 10);
  $('#pl-haz').innerHTML = hz.length ? hz.map(z => `<div class="hz ${z.kind === 'Water' ? 'wat' : 'sand'}"><b>${z.kind}${z.reach > g.back + 2 ? ' past the green' : z.side === 'line' ? ' on your line' : ' ' + z.side}</b><span>${yd(z.reach)} to reach${z.carry - z.reach > 4 ? ` · ${yd(z.carry)} to carry` : ''}</span></div>`).join('')
    : `<p class="note">${h.bunkers.length || h.water.length ? 'Nothing between you and the green on this line.' : "No bunkers or water are mapped for this hole yet. Check the imagery on the map."}</p>`;

  drawMap(h, p, A);
  renderBag(A.clubs);

  // caddie (needs weather and elevation, which arrive async)
  if (fetchMore) { await conditions(p); }
  const [e1, e2] = await elevations([p, h.center]);
  const rise = e1 != null && e2 != null ? (e2 - e1) / YD : null;
  const pick = pickClub(A, rise); if (!pick) return;
  const am = aimLine(A, pick), c = pick.club, d = Math.round(pick.need), dz = Math.round(A.tgt / YD);
  const plays = pick.kind === 'layup' ? (pick.pl.parts.length ? `Today every club goes ${Math.abs(Math.round((1 / pick.k - 1) * 100))}% ${pick.k > 1 ? 'shorter' : 'farther'} (${pick.pl.parts.map(([t, v]) => t).join(', ')})` : 'No wind or slope to speak of') : pick.pl.parts.length ? `Plays like <b>${d}</b> (${pick.pl.parts.map(([t, v]) => `${t} ${v > 0 ? '+' : '−'}${Math.round(Math.abs(v))}`).join(', ')})` : `Plays like <b>${d}</b>: no wind or slope to speak of`;
  let main, say;
  if (pick.kind === 'approach') {
    main = `<div class="pick"><span class="kick">Hit</span><b>${esc(c.c)}</b><span>${c.carry} yd carry${c.src === 'typical' ? ' (typical)' : ''}</span></div>`;
    say = `${dz} to the ${flag === 'middle' ? 'middle' : flag + ' flag'}, plays like ${d}. Hit your ${c.c}. ${am.text}.`;
  } else {
    const sk = pick.skipped && pick.skipped.haz ? `<p>${esc(pick.skipped.club.c)} would run into the ${pick.skipped.haz.kind.toLowerCase()} at ${yd(pick.skipped.haz.reach)}–${yd(pick.skipped.haz.carry)}, so club down.</p>` : '';
    main = `<div class="pick"><span class="kick">${dist(p, teeOf(h)) < 40 ? 'Tee shot' : 'Lay up'}</span><b>${esc(c.c)}</b><span>carries about ${pick.today} today, leaves about ${Math.max(0, pick.leaves)} in</span></div>${sk}`;
    say = `${dz} to the green. Hit ${c.c}, it leaves about ${Math.max(0, pick.leaves)} in. ${am.text}.`;
  }
  const why = am.why.length ? `<p class="note">${Math.abs(am.o) < 3 && am.why.length > 1 ? `The ${esc(am.why.join(' and '))}: they roughly cancel out.` : `${esc(am.text)} because ${esc(am.why.join(' and '))}.`}</p>` : '';
  const fav = am.favor ? `<p class="note">You've been fighting a ${esc(am.missId)}, so favour the ${am.favor} side${hz.some(z => z.side === (am.favor === 'left' ? 'right' : 'left')) ? ': there\'s trouble on the other side' : ''}.</p>` : '';
  const src = c.src === 'typical' ? `<p class="note">That's a typical ${esc(c.c.toLowerCase().replace('driver', 'driver'))} distance. Save Toptracer shots with it, or set your carries below, and I'll use yours.</p>` : '';
  $('#pl-cad').innerHTML = `${main}<p class="aimtxt">${esc(am.text)}</p><p>${plays}.</p>${why}${fav}${src}`;
  lastSay = say;
}

function renderBag(clubs) {
  const el = $('#pl-bag'); if (el.contains(document.activeElement)) return;
  el.innerHTML = CLUBS.map(c => { const b = clubs.find(x => x.c === c), mine = store.get('carries', {})[c];
    return `<label class="bagrow"><span>${esc(c)}</span><input type="number" inputmode="numeric" min="0" max="350" data-club="${esc(c)}" value="${mine === 0 ? '' : mine || ''}" placeholder="${b ? b.carry : '—'}" aria-label="${esc(c)} carry in yards"><small>${b ? esc(b.src) : 'not in bag'}</small></label>` }).join('');
}

// ---------- location ----------
function startGps() {
  if (watch != null) { navigator.geolocation.clearWatch(watch); watch = null; gps = null; store.set('play-gps', false); release(); render(false); return }
  if (!navigator.geolocation) { $('#pl-status').textContent = "This device can't share its location."; return }
  $('#pl-status').textContent = 'Finding you…';
  watch = navigator.geolocation.watchPosition(pos => {
    const first = !gps; gps = { lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy, at: Date.now() }; store.set('play-gps', true);
    if (onCourse([gps.lat, gps.lon])) { pretend = null; if (first) jumpToNearest(); else autoAdvance(); keepAwake() }
    render(first);
  }, err => { if (err.code !== 1 && gps) return; // a missed fix mid-round: keep the last one and keep listening
    watch != null && navigator.geolocation.clearWatch(watch); watch = null; render(false).then(() => $('#pl-status').textContent = err.code === 1 ? 'Location is off for this app. Turn it on in Settings to get live distances.' : "Couldn't get your location. Try again outside.") },
  { enableHighAccuracy: true, maximumAge: 3000, timeout: 30000 });
  render(false);
}
function jumpToNearest() { // on the first fix, pick the hole whose tee you're standing on
  const p = [gps.lat, gps.lon], list = holes(); let best = -1, bd = 40;
  list.forEach((h, i) => { const d = Math.min(...[teeOf(h), ...h.tees].map(t => dist(p, t))); if (d < bd) { bd = d; best = i } });
  if (best >= 0 && best !== hi) { hi = best; store.set('play-hole', hi); autoNote = `You're on the ${best + 1} tee.`; setTimeout(() => autoNote = '', 15000) }
}
function autoAdvance() {
  const list = holes(), nx = list[hi + 1]; if (!nx) return;
  const p = [gps.lat, gps.lon];
  if (Math.min(...[teeOf(nx), ...nx.tees].map(t => dist(p, t))) < 30 && dist(p, hole().center) > 50) { hi++; store.set('play-hole', hi); aim = null; autoNote = `Moved to hole ${hi + 1}.`; setTimeout(() => autoNote = '', 8000) }
}
async function keepAwake() { try { if (!lock && navigator.wakeLock && !$('#play').hidden) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => lock = null) } } catch (e) { } }
function release() { try { lock && lock.release() } catch (e) { } lock = null }

// ---------- wire up ----------
function go(i) { hi = i; store.set('play-hole', hi); aim = null; pretend = null; autoNote = ''; render() }
$('#pl-prev').onclick = () => go(hi - 1);
$('#pl-next').onclick = () => go(hi + 1);
$('#pl-combo').onchange = e => { combo = +e.target.value; store.set('play-combo', combo); go(0) };
$('#pl-flag').onclick = e => { const b = e.target.closest('button'); if (!b) return; flag = b.dataset.f; store.set('play-flag', flag); render() };
$('#pl-gps').onclick = startGps;
$('#pl-here').onclick = () => { pretend = aim; aim = null; render() };
$('#pl-reset').onclick = () => { pretend = null; aim = null; render() };
$('#pl-say').onclick = () => { if (!lastSay) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(lastSay); u.rate = 1.02; speechSynthesis.speak(u) } catch (e) { } };
$('#pl-map').addEventListener('click', e => { const b = $('#pl-map'); if (!b._inv) return; const q = b._inv(e.clientX, e.clientY); aim = aim && dist(q, aim) < 8 ? null : q; render(false) });
$('#pl-bag').addEventListener('change', e => { const i = e.target.closest('input[data-club]'); if (!i) return; const m = store.get('carries', {}), v = i.value.trim(); if (v === '') delete m[i.dataset.club]; else m[i.dataset.club] = Math.max(0, Math.round(+v)); store.set('carries', m); i.blur(); render(false) });
$('#pl-bagreset').onclick = () => { store.set('carries', {}); render(false) };
addEventListener('resize', () => { if (data && !$('#play').hidden) render(false) });
document.addEventListener('tab', e => { document.body.classList.toggle('on-play', e.detail === 'play'); if (e.detail === 'play') { load(); if (watch != null) keepAwake() } else release() });
document.addEventListener('visibilitychange', () => { if (!document.hidden && watch != null && !$('#play').hidden) keepAwake() });

async function load() {
  if (data) return render();
  try { data = await (await fetch('sites/valley-oaks-holes.json')).json() } catch (e) { $('#pl-status').textContent = "Couldn't load the hole maps."; return }
  $('#pl-combo').innerHTML = data.combos.map((c, i) => `<option value="${i}">${c[0]} front, ${c[1]} back</option>`).join('');
  combo = Math.min(combo, data.combos.length - 1); $('#pl-combo').value = combo;
  if (store.get('play-gps', false) && watch == null) startGps(); else render();
}
if (!$('#play').hidden) { document.body.classList.add('on-play'); load() }

// test hooks
window.GCplay = { _set: o => { if ('gps' in o) gps = o.gps; if ('wx' in o) { wx = o.wx; wxAt = Date.now() } if ('hole' in o) hi = o.hole; if ('pretend' in o) pretend = o.pretend; return render(false) }, state: () => ({ hi, combo, flag, gps, pretend, aim, lastSay }), data: () => data, load };
