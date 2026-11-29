# Golf Coach

A pocket golf coach that runs in the browser: https://loprz.github.io/golf-coach/

- **Fix my miss**: pick your miss for likely causes, one fix and drills.
- **Swing check**: live camera or uploaded clip. MediaPipe pose tracking runs on-device, detects each swing, pulls address / top / impact / finish, draws the skeleton, spine line and hand path, flags faults, and tells you which camera angle to film next. Optional Claude coaching with your own Anthropic API key (stored only in your browser).
- **Practice plan**, **Round review** and **Session log**.

Static site, no build step. Files: `index.html`, `styles.css`, `app.js` (coaching tabs), `swing.js` (camera + pose), `analysis.js` (swing phase detection and metrics).

Measurements are 2D estimates from a single camera; club and clubface aren't tracked.
