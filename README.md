# Golf Coach

A pocket golf coach set on a 3D driving range (three.js) that runs in the browser: https://loprz.github.io/golf-coach/

The app is a 3D driving range. Each part of the coach is a station you fly to: the range (fix my miss, with your miss shape flown in 3D), the hitting bay (swing check with a rotatable 3D replay of your swing), the practice green, the scoreboard and the clubhouse.

- **Fix my miss**: pick your miss for likely causes, one fix and drills.
- **Swing check**: live camera or uploaded clip. MediaPipe pose tracking runs on-device, detects each swing, pulls address / top / impact / finish, draws the skeleton, spine line and hand path, flags faults, and tells you which camera angle to film next. Optional Claude coaching with your own Anthropic API key (stored only in your browser).
- **Practice plan**, **Round review** and **Session log**.

Static site, no build step. Files: `index.html`, `styles.css`, `app.js` (coaching tabs), `swing.js` (camera + pose), `analysis.js` (swing phase detection and metrics), `world.js` (three.js scene, camera flights, ball flights, 3D swing replay).

Measurements are 2D estimates from a single camera; club and clubface aren't tracked.

## Courses

Pick a course from the menu at the top:

- **Practice range**: the generic range.
- **Valley Oaks, Visalia**: the real driving range at Valley Oaks Golf Course, built from public-domain data. The ground is USDA NAIP aerial imagery (via USGS The National Map) draped on USGS 3DEP 1 m elevation, with trees detected from the photo. Files are in `sites/valley-oaks/` (`site.json` holds the layout in UTM 11N, `height.bin` a 2 m height grid, `naip.jpg` the photo). The imagery was captured on 2022-06-24, before the 2025 remodel that added 26 covered Toptracer bays (modelled in 3D on the old mat line), and the target flag yardages are placeholders to confirm on site (edit `targets` in `site.json`).
