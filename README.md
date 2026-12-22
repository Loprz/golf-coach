# Golf Coach

A pocket golf coach set on a 3D driving range (three.js) that runs in the browser: https://loprz.github.io/golf-coach/

Six tabs in a floating bar: **Fix** (pick your miss for likely causes, one fix and drills), **Swing** (camera swing check), **Shots** (Toptracer shots with physics-based ball flight and conditions), **Play** (on-course GPS yardages and a caddie at Valley Oaks), **Round** (round review with course pars) and **Practice** (session plans and your session log).

Two views, switched with **Cards / 3D** at the top:

- **Cards** (default): each tab is a scrolling page of cards, and the live 3D scene for that tab (the range, your bay and swing replay, the ball flight, the scoreboard, the practice green) sits in the card at the top. Drag it to look around.
- **3D**: the range fills the screen, as a place you move around, with the same content in a sheet floating over it.

One WebGL canvas serves both: `app.js` moves it into the active tab's top card in Cards mode and behind everything in 3D mode, and `world.js` sizes the camera to whichever box it is in.

- **Swing check**: live camera or uploaded clip. MediaPipe pose tracking runs on-device, detects each swing, pulls address / top / impact / finish, draws the skeleton, spine line and hand path, flags faults, and tells you which camera angle to film next. Optional Claude coaching with your own Anthropic API key (stored only in your browser).

Static site, no build step. Files: `index.html`, `styles.css`, `app.js` (coaching tabs), `swing.js` (camera + pose), `analysis.js` (swing phase detection and metrics), `world.js` (three.js scene, camera flights, ball flights, 3D swing replay).

Measurements are 2D estimates from a single camera; club and clubface aren't tracked.

## Courses

Pick a course from the menu at the top:

- **Practice range**: the generic range.
- **Valley Oaks, Visalia**: the real driving range at Valley Oaks Golf Course. By default the ground uses Esri World Imagery Wayback (release 2026-11-18, Maxar WorldView-2 capture of 2025-11-03, after the remodel), streamed live from Esri's tile service with attribution and never stored in this repo; the 26 covered bays, patio and clubhouse positions are measured from that image. A menu switches to the public-domain NAIP layer below, which is also the fallback if Esri tiles can't load. Use of Esri imagery is subject to Esri's terms of use.
  The NAIP option is built from public-domain data. The ground is USDA NAIP aerial imagery (via USGS The National Map) draped on USGS 3DEP 1 m elevation, with trees detected from the photo. Files are in `sites/valley-oaks/` (`site.json` holds the layout in UTM 11N, `height.bin` a 2 m height grid, `naip.jpg` the photo). The imagery was captured on 2022-06-24, before the 2025 remodel that added 26 covered Toptracer bays (modelled in 3D on the old mat line), and the target flag yardages are placeholders to confirm on site (edit `targets` in `site.json`).

## Toptracer shots

On the Shots tab, "Add a Toptracer shot" takes a screenshot of the bay screen or the Toptracer Range app (read by Claude with your own API key) or typed numbers. The shot plays as the real ball flight from your bay and is compared with the faults the camera saw on your last swing. Shots are stored in the browser in the GSPro OpenConnect shape (which OpenGolfAPI accepts as OpenShot), with `x-toptracer` and `x-golfcoach` extension fields, and can be copied as JSON.

### Ball-flight physics and conditions

When a shot has ball speed and launch angle, the flight comes from [OpenGolfCoach](https://github.com/OpenLaunchLabs/open-golf-coach) (Apache 2.0, Open Launch Labs), compiled to WebAssembly in `vendor/opengolfcoach/` (build details in `README.txt` there). Toptracer doesn't measure spin, so `shotphys.js` finds the backspin and sidespin that make the model match the measured carry, height, offline and curve. That gives a physics-based 3D flight, a shot name ("Straight Fade", "Push Slice"…) and a carry corrected to 70 °F at sea level, so shots from different days compare fairly. Estimated spin is saved under `x-golfcoach.physics`, never in OpenShot's measured `BallData`.

`weather.js` gets current temperature, humidity, pressure and wind from [Open-Meteo](https://open-meteo.com/) (free, no key, CC BY 4.0). At Valley Oaks the wind is split into head/tail and cross components along the range (which faces 88.6° true); elsewhere it asks for your location once. The ball-flight model uses today's air, and each saved shot keeps its conditions under `x-golfcoach.weather`.

## Course data

## Play (on the course)

GPS yardages to the front, middle and back of each green at Valley Oaks (all 27 holes, three 18-hole combinations), carries to bunkers and water on your line, and a hole map over Esri imagery. Tap the map to measure to any spot; "Pretend I'm here" moves you there to plan from home.

The caddie turns the distance into a club: it starts from your carries (typed in, or the average of your saved Toptracer shots normalised to 70 °F at sea level, or typical numbers), adjusts for wind (about 1% per mph into you, 0.5% per mph behind), air density from the ball-flight model, and rise or fall to the green, then aims off for crosswind and for the way your shots usually finish left or right. When the green is out of reach it picks the longest club whose landing zone is clear of trouble.

Hole data comes from OpenStreetMap (`sites/valley-oaks-holes.json`, built with `scripts/build-holes.py` from an Overpass export). The Oaks nine has greens and bunkers mapped; Valley and Lakes have hole lines and pin positions only, so their front and back yardages are estimated and no hazards are shown yet. Elevation is from Open-Meteo's 90 m model, so small slopes don't show up.

Round review can look up a US course from [OpenGolfAPI](https://opengolfapi.org/) (free, no key; © OpenStreetMap contributors, ODbL). Its hole-by-hole pars fill in the number of fairway holes and add a score-to-par line. Valley Oaks is listed as its three 18-hole combinations (Valley Oaks, Oaks Lakes, Lakes Valley).

## Swing measurements

Early extension is measured against the mid-ankle point and flagged above 0.06 torso-lengths, calibrated to [arXiv 2611.11515](https://arxiv.org/abs/2611.11515), which found early extenders' hips move about 0.033 body heights toward the ball by impact versus 0.003 for other amateurs. Shoulder turn, hip turn and X-factor at the top come from MediaPipe's 3D world landmarks (the same metrics Pose2Par computes with a heavier pipeline); from one camera they are estimates, best for comparing your own swings.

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

## Releasing to testers

Testers: iPhone via TestFlight (public link https://testflight.apple.com/join/M1NzWBK2, group "Friends"; your account is in the internal group "Team"), Android via Google Play internal testing (https://play.google.com/apps/internaltest/4699570070970204278, email list "Friends" in Play Console).

Every push to `main` that changes the app runs `.github/workflows/native.yml`. When these repo secrets exist, the run also ships the build, numbered with the run number (Android versionCode and iOS build number):

| Secret | What it is |
|---|---|
| `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEY_ALIAS`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD` | The Play upload key (`~/golf-coach-upload.jks`). Keep a backup. |
| `PLAY_SERVICE_ACCOUNT_JSON` | JSON key of a Google Cloud service account invited in Play Console with permission to release to testing tracks. |
| `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` | An App Store Connect API key (Admin role, so Xcode can sign in the cloud) and the contents of its `.p8` file. |

Android goes straight to internal testing. iPhone builds reach the Team group as soon as Apple processes them (about 15 minutes) and the Friends group after Apple's beta check, usually quick for updates. The tester notes are the commit message's first line. Edits that only touch `.md` files don't release. Run the workflow by hand from the Actions tab to release without a code change.
