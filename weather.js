// Current conditions from Open-Meteo (free, no key; data CC BY 4.0, credit required).
// Used to note the wind on each shot and to let the ball-flight model use today's air.

const cache = {};
export const SITES = {
  // middle of the Valley Oaks range; you hit toward UTM grid east, which is 88.6° true there
  'valley-oaks': { lat: 36.3185, lon: -119.3846, heading: 88.6, name: 'Valley Oaks range' },
};

export async function current(lat, lon) {
  const key = lat.toFixed(3) + ',' + lon.toFixed(3), hit = cache[key];
  if (hit && Date.now() - hit.at < 15 * 60 * 1000) return hit.wx;
  const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(4) + '&longitude=' + lon.toFixed(4) +
    '&current=temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m' +
    '&wind_speed_unit=mph&timezone=auto';
  const r = await fetch(u);
  if (!r.ok) throw new Error('weather service returned ' + r.status);
  const j = await r.json(), c = j.current;
  const wx = { time: c.time, tempC: c.temperature_2m, humidity: c.relative_humidity_2m, pressureHpa: c.surface_pressure,
    windMph: c.wind_speed_10m, windFrom: c.wind_direction_10m, gustMph: c.wind_gusts_10m, elevation: j.elevation, lat, lon };
  cache[key] = { at: Date.now(), wx };
  return wx;
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const compass = deg => COMPASS[Math.round(((deg % 360) + 360) % 360 / 45) % 8];

// Wind relative to the target line. heading = direction you hit toward (degrees from north).
// head > 0: into you; cross > 0: blowing from your right, so it pushes the ball left.
export function relative(wx, heading) {
  const a = (wx.windFrom - heading) * Math.PI / 180;
  return { head: wx.windMph * Math.cos(a), cross: wx.windMph * Math.sin(a) };
}

export function describe(wx, heading) {
  const f = Math.round(wx.tempC * 9 / 5 + 32), w = Math.round(wx.windMph);
  let s = `${f}°F, wind ${w} mph from the ${compass(wx.windFrom)}`;
  if (wx.gustMph > wx.windMph + 5) s += ` (gusts ${Math.round(wx.gustMph)})`;
  if (heading != null && w >= 3) {
    const { head, cross } = relative(wx, heading), parts = [];
    if (Math.abs(head) >= 2) parts.push(head > 0 ? `${Math.round(head)} mph into you` : `${Math.round(-head)} mph behind you`);
    if (Math.abs(cross) >= 2) parts.push(`${Math.round(Math.abs(cross))} mph ${cross > 0 ? 'right-to-left' : 'left-to-right'}`);
    if (parts.length) s += `: ${parts.join(', ')}`;
  }
  return s;
}
