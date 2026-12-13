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
- **Valley Oaks, Visalia**: the real driving range at Valley Oaks Golf Course. By default the ground uses Esri World Imagery Wayback (release 2026-11-18, Maxar WorldView-2 capture of 2025-11-03, after the remodel), streamed live from Esri's tile service with attribution and never stored in this repo; the 26 covered bays, patio and clubhouse positions are measured from that image. A menu switches to the public-domain NAIP layer below, which is also the fallback if Esri tiles can't load. Use of Esri imagery is subject to Esri's terms of use.
  The NAIP option is built from public-domain data. The ground is USDA NAIP aerial imagery (via USGS The National Map) draped on USGS 3DEP 1 m elevation, with trees detected from the photo. Files are in `sites/valley-oaks/` (`site.json` holds the layout in UTM 11N, `height.bin` a 2 m height grid, `naip.jpg` the photo). The imagery was captured on 2022-06-24, before the 2025 remodel that added 26 covered Toptracer bays (modelled in 3D on the old mat line), and the target flag yardages are placeholders to confirm on site (edit `targets` in `site.json`).

## Toptracer shots

In the hitting bay, "Add your Toptracer shot" takes a screenshot of the bay screen or the Toptracer Range app (read by Claude with your own API key) or typed numbers. The shot plays as the real ball flight from your bay and is compared with the faults the camera saw on your last swing. Shots are stored in the browser in the GSPro OpenConnect shape (which OpenGolfAPI accepts as OpenShot), with `x-toptracer` and `x-golfcoach` extension fields, and can be copied as JSON.

## AR swing replay

After a swing, "View in AR" (in the replay bar) places your 3D swing life-size on the floor through your phone's camera, using the 8th Wall XR Engine (`@8thwall/engine-binary`, loaded from jsDelivr only when you tap the button). Walk around it, slow it down, or hold it at address, top, halfway down, impact or finish; the coaching highlight carries over. Needs Safari on iPhone/iPad or Chrome on Android, with camera and motion access.

The XR Engine is © 2026 Niantic Spatial, Inc. and is used under the [XR Engine License Agreement](https://github.com/8thwall/engine/blob/main/LICENSE), provided without warranty. This project is not affiliated with or endorsed by Niantic Spatial.

## Hand-held phones

Set **Phone → Someone holding it** in the hitting bay. Every frame is then re-expressed relative to the golfer's feet (smoothed ankle midpoint and shin length), which removes most camera pan, zoom and shake before measuring. Live capture also tells you which body parts are out of frame, and no longer drops a swing when the hands blur for a moment mid-swing.

## Native apps (iPhone and Android)

The same app ships as native iOS and Android apps with [Capacitor](https://capacitorjs.com) 9 (needs Node 24; `appId` `io.github.loprz.golfcoach`). The web files at the repo root are copied into `www/` by `npm run build:web`, then into each native project by `npx cap sync`. The GitHub Pages site keeps working unchanged.

```bash
npm ci
npm run ios       # builds www/, syncs, opens Xcode
npm run android   # builds www/, syncs, opens Android Studio
```

Every push to `main` builds both apps in GitHub Actions (`.github/workflows/native.yml`): a debug Android APK you can download from the run, and an unsigned iOS simulator build that checks the project compiles.

### TestFlight (iPhone)

1. On the Mac: `npm ci && npm run ios`. Xcode opens the project.
2. In Xcode, select the **App** target, open **Signing & Capabilities**, tick *Automatically manage signing* and pick your team. Change the bundle ID if `io.github.loprz.golfcoach` is taken.
3. Choose **Any iOS Device (arm64)** as the destination, then **Product › Archive**.
4. In the Organizer: **Distribute App › App Store Connect › Upload**. The first upload creates the app record if you have made one in App Store Connect (My Apps › + › New App, same bundle ID).
5. In App Store Connect › TestFlight, add yourself and friends as testers. Internal testers (up to 100 people on your team) can install right away; external testers need a short beta review.

### Android

Install the APK from the latest Actions run on an Android phone (allow installs from unknown sources), or open `android/` in Android Studio to build a signed release for Google Play internal testing.
