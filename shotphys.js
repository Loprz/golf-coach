// Ball-flight physics for measured shots, using OpenGolfCoach (Apache-2.0, Open Launch Labs),
// compiled to WebAssembly and vendored in vendor/opengolfcoach (see README.txt there).
//
// Toptracer shows ball speed, launch, carry, height, offline and curve, but not spin.
// We find the backspin and sidespin that make the physics model land where Toptracer
// says the ball landed, then use that model for the 3D flight, the shot name and a
// "standard conditions" carry you can compare across days.

let ready = null, calc = null;
export function load() {
  if (!ready) ready = import('./vendor/opengolfcoach/opengolfcoach.js').then(async m => {
    await m.default({ module_or_path: new URL('./vendor/opengolfcoach/opengolfcoach_bg.wasm', import.meta.url) });
    calc = m.calculate_derived_values;
  });
  return ready;
}
export function _setCalc(fn) { calc = fn; ready = Promise.resolve(); } // tests

const MPH = 0.44704, YD = 0.9144, FT = 0.3048;
// rough typical backspin by club, only used to pick between the two spin rates that fit a carry
const PRIOR = { 'Driver': 2700, '3 wood': 3600, '5 wood': 4300, 'Hybrid': 4500, '4 iron': 4800, '5 iron': 5400, '6 iron': 6200,
  '7 iron': 7000, '8 iron': 7900, '9 iron': 8600, 'PW': 9300, 'GW': 9800, 'SW': 10000, 'LW': 10000 };
export const STANDARD = { temperature_kelvin: 294.26, humidity_percent: 50, elevation_meters: 0, pressure_pascals: 101325 }; // 70 °F, sea level

function air(wx) {
  if (!wx) return {};
  const a = {};
  if (wx.tempC != null) a.temperature_kelvin = wx.tempC + 273.15;
  if (wx.humidity != null) a.humidity_percent = wx.humidity;
  if (wx.pressureHpa != null) a.pressure_pascals = wx.pressureHpa * 100;
  if (wx.elevation != null) a.elevation_meters = wx.elevation;
  return a;
}
function run(inp) { return JSON.parse(calc(JSON.stringify(inp))).open_golf_coach; }

// d: {club, speed (mph), launch (deg), carry, offline, curve (yd), height (ft)}; wx: weather or null
export function fit(d, wx) {
  if (!calc || !(d.speed > 0) || !(d.launch > 0)) return null;
  const base = { ball_speed_meters_per_second: d.speed * MPH, vertical_launch_angle_degrees: d.launch, ...air(wx) };
  const C = d.carry > 0 ? d.carry * YD : null, H = d.height > 0 ? d.height * FT : null, prior = PRIOR[d.club] || 6000;
  const curve = d.curve != null && C ? d.curve * YD : null, off = d.offline != null ? d.offline * YD : null;
  // start direction: where the ball would have finished without curve (Toptracer's offline minus curve)
  const hla = C && off != null && curve != null ? Math.atan2(off - curve, C) * 180 / Math.PI : 0;
  let bs = prior, ss = 0;
  const err = (o, b) => (C ? ((o.carry_distance_meters - C) / C) ** 2 * 400 : 0) + (H ? ((o.peak_height_meters - H) / H) ** 2 * 40 : 0) + ((b - prior) / prior) ** 2;
  const at = (b, s) => run({ ...base, horizontal_launch_angle_degrees: hla, backspin_rpm: b, sidespin_rpm: s });
  for (let pass = 0; pass < 2; pass++) {
    if (C || H) { // backspin: coarse grid, then refine
      let best = bs, be = Infinity;
      for (let b = 1000; b <= 11000; b += 250) { const e = err(at(b, ss), b); if (e < be) { be = e; best = b } }
      for (let b = best - 240; b <= best + 240; b += 20) { if (b < 200) continue; const e = err(at(b, ss), b); if (e < be) { be = e; best = b } }
      bs = best;
    }
    if (off != null && C) { // sidespin: offline grows with sidespin, so bisect
      let lo = -4000, hi = 4000;
      for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (at(bs, mid).offline_distance_meters < off) lo = mid; else hi = mid }
      ss = Math.round((lo + hi) / 2);
    }
  }
  const o = run({ ...base, horizontal_launch_angle_degrees: hla, backspin_rpm: bs, sidespin_rpm: ss, trajectory_enabled: true, trajectory_output_framerate_hz: 30 });
  const std = run({ ...base, ...STANDARD, horizontal_launch_angle_degrees: hla, backspin_rpm: bs, sidespin_rpm: ss });
  const hand = d.hand === 'left' ? 'left_handed' : 'right_handed';
  return {
    backspin: bs, sidespin: ss, hla: +hla.toFixed(1), spin: Math.round(o.total_spin_rpm), axis: +o.spin_axis_degrees.toFixed(1),
    carry: o.carry_distance_meters / YD, offline: o.offline_distance_meters / YD, apex: o.peak_height_meters / FT,
    descent: o.descent_angle_degrees, hang: o.hang_time_seconds, club: o.club_speed_meters_per_second / MPH, smash: o.smash_factor,
    name: o.shot_name && o.shot_name[hand], rank: o.shot_rank && o.shot_rank[hand],
    stdCarry: std.carry_distance_meters / YD, fitErr: C ? Math.abs(o.carry_distance_meters - C) / YD : null,
    // trajectory in metres: x downrange, y right of the target line, z up
    pts: (o.trajectory && o.trajectory.points || []).map(p => ({ x: p.x, y: p.y, z: p.z, t: p.t })),
  };
}

// How today's air changes a stock shot, in yards (positive = flies farther than at 70 °F, sea level).
export function airEffect(wx) {
  if (!calc || !wx) return null;
  const shot = { ball_speed_meters_per_second: 120 * MPH, vertical_launch_angle_degrees: 16.3, backspin_rpm: 7000, sidespin_rpm: 0 }; // a typical 7-iron
  const a = run({ ...shot, ...air(wx) }).carry_distance_meters, b = run({ ...shot, ...STANDARD }).carry_distance_meters;
  return { yards: (a - b) / YD, base: b / YD };
}
