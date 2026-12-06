---
type: TechBrief
title: "Photo wall viewer tech brief"
description: Verified repo state, locked stack, and the v1 architecture to build.
status: draft
generated: { by: "agent", at: "2026-12-06T10:47:00-05:00" }
---

# Tech brief - current state and architecture

Parent re-checked the repo, the live URL, the Vite Pages guide, and the MDN `requestPermission` page on 6 Dec 2026. The rest of the platform claims were accepted from the architecture research pass the same day, which cited primary docs. Distances, timers, the module list, and the database shape are design choices, not measurements.

## Current architecture (verified)

Re-checked after the Phase 2 phone check on 6 Dec 2026.

- The locked requirements are this plan tree. Phase 3 placed sized photos in front of the camera. They rendered upside down until the texture bitmap used `imageOrientation: "flipY"`. Phase 4 has not started.
- `README.md` stays the repository front page and is not copied into `dist`.
- `.gitignore` ignores `dist/` and `node_modules/`. The app is Vite, TypeScript, Vitest, and `three`. Only `src/scene.ts` imports `three`.
- Public repo: https://github.com/Danjohnsonnj/photo-wall-viewer
- GitHub Pages source is GitHub Actions. https://danjohnsonnj.github.io/photo-wall-viewer/ served the live camera at `6e30141`. Daniel saw the camera, Add, and the hint. He waived the deny steps. The transparent canvas did not hide the video.

## Locked technical choices

- Host: public GitHub Pages. No upload server. Photos never go to the repo.
- App: Vite, TypeScript, Three.js `WebGLRenderer` (WebGL 2). No React. No WebGPU.
- Browser APIs: `getUserMedia`, one file input, `createImageBitmap`, `deviceorientation`, IndexedDB.
- Memory: `devicePixelRatio` cap 2. Decode and texture upload in series.
- Tracking: tilt and compass only. No depth, no LiDAR, no paid tracker. The camera position does not follow the person walking.
- Storage: this phone’s Safari tab. A home-screen icon is a different store. A normal tab can lose data after about a week. The schema does not fix either fact.

Prefer native browser APIs. Three.js is the one library, and only `src/scene.ts` may import it.

## Pages

Vite `base` is `/photo-wall-viewer/`. The default `/` would request scripts at the domain root and the project URL would look blank.

Publish with GitHub Actions, not a committed `dist` and not a `gh-pages` branch. `README.md` stays the repository front page and is not copied into `dist`.

One-time human step: Settings → Pages → Source → GitHub Actions. Done in Phase 1. `build_type` is `workflow`.

Workflow file `.github/workflows/deploy.yml`, copied from the Vite static-deploy guide as fetched on 6 Dec 2026. Push to `main` and `workflow_dispatch`. Permissions `contents: read`, `pages: write`, `id-token: write`. Concurrency group `pages`. One `deploy` job, environment `github-pages`, `ubuntu-latest`. Steps: checkout `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` (v7), setup-node `actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1` (v7) with `node-version: lts/*` and `cache: npm`, `npm ci`, `npm run build`, configure-pages `actions/configure-pages@45bfe0192ca1faeb007ade9deae92b16b8254a0d` (v6), upload-pages-artifact `actions/upload-pages-artifact@fc324d3547104276b827a68afc52ff2a11cc49c9` (v5) with `path: './dist'`, deploy-pages `actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346` (v5).

`index.html` includes `<meta name="photo-wall-build" content="<git sha>">` so a `curl` can tell which build is live. `.nojekyll` is not used. Actions publishes the artifact as the site.

## Modules

Plain HTML chrome. No React.

| File | Owns | Must not |
| --- | --- | --- |
| `index.html` | viewport `width=device-width, initial-scale=1, viewport-fit=cover`. End state also has canvas, video, and a hidden file input | — |
| `src/main.ts` | boot order and wiring | import `three` |
| `src/site.ts` | `pagesBase` and `resolveBuildId` | import `three` |
| `src/chrome.ts` | Add, hint, touch mark, Set wall, size sheet, crop sheet, Saved sheet, delete confirm | import `three` or `src/scene.ts` |
| `src/permission.ts` | denial state machine | import `three` or call `getUserMedia` |
| `src/live-camera.ts` | explanation copy and `getUserMedia`. Only caller of `permission.ts` | import `three` |
| `src/orientation.ts` | compass permission and the device quaternion `{x,y,z,w}` | import `three` |
| `src/pixel-ratio.ts` | `capPixelRatio` | import `three`. Only `scene.ts` calls it |
| `src/sizes.ts` | long-edge and default size choice | import `three`. Only `images.ts` calls it |
| `src/decode-queue.ts` | one decode at a time | import `three`. Only `images.ts` calls it |
| `src/images.ts` | decode, center crop, JPEG. Only caller of `sizes.ts`, `decode-queue.ts`, and `crop.ts` | import `three` |
| `src/save-document.ts` | pure wall and photo records | import `three` or call `fetch`. Only `db.ts` persists it |
| `src/db.ts` | IndexedDB. Only persistence caller of `save-document.ts` | import `three` |
| `src/hold.ts` | hold timing | import `three`. Only `gestures.ts` calls it |
| `src/remove.ts` | delete-arm state | import `three`. Only `gestures.ts` calls it |
| `src/gestures.ts` | pointers on the canvas. Only caller of `hold.ts`, `remove.ts`, and `snap.ts` | import `three` |
| `src/scene.ts` | the only `three` import. Renderer, pixel ratio, video fallback, photo meshes | import chrome or the file input |
| `src/pose.ts` | confirm quaternion, plane normal, match against a later reading | import `three` or touch the DOM |
| `src/snap.ts` | glow and stick decisions from a distance | import `three` |
| `src/crop.ts` | center-crop rectangles | import `three` |

Phase 1 creates `index.html` without canvas, video, or a file input, plus `src/main.ts`, `src/site.ts`, and `vite.config.ts`. `three` is installed in Phase 2, not before. Pure modules are what Vitest imports. `npm test` is Vitest with no browser. `npm run build` is `vite build`. No Playwright.

Boot: open IndexedDB, wait for the camera tap, restore `current` one photo at a time, apply orientation after a wall confirm has stored a quaternion.

## Live camera

The picture is a full-screen `<video>` behind a transparent canvas. Photos are the only WebGL objects.

Video attributes: `playsinline`, `muted`, `autoplay`. Constraints: `audio: false`, `facingMode: { ideal: 'environment' }`, ideal size 1280×720. Set `srcObject`, then `play()` inside the same tap that called `getUserMedia`.

Permission, in order:

1. First screen explains. A button tap calls `getUserMedia`. The system sheet is that tap.
2. On rejection, explain and offer one retry button. That tap is the only second call.
3. After a second rejection, tell the person to turn the camera on in Settings. No third prompt. No second view.

Renderer: `alpha: true`, `premultipliedAlpha: false`, clear color alpha 0, `preserveDrawingBuffer: false`, `setPixelRatio(Math.min(devicePixelRatio, 2))`. Materials are `MeshBasicMaterial`.

If the Phase 2 phone check shows an opaque black canvas, switch that phase to a camera-parented `VideoTexture` plane that fills the view and stays screen-locked. Do not add a second product view.

## Invisible plane

Meters. World Y is up. The plane passes through the origin. Device axes follow the orientation spec: x to the right, y toward the top of the phone, z out of the screen. The wall normal is the confirm quaternion applied to device +Z.

```text
viewDistanceM = 1.2
holdDistanceM = 0.6
snapDistanceM = 0.12
photoLongEdgeM = 0.40
```

These are tune constants. They are not a measured phone-to-wall distance. `snapDistanceM` is accepted only in Phase 8.

On the Set wall tap, if `DeviceOrientationEvent.requestPermission` exists, call it with `true` so the request includes the magnetometer. MDN documents that argument. If that call rejects, call it once with no argument. Compass is this second system sheet, not stacked on the camera sheet.

Each `deviceorientation` frame:

- If `webkitCompassHeading` is a number and is ≥ 0, use alpha `(360 - webkitCompassHeading) mod 360`.
- Otherwise use `event.alpha`, and treat yaw as arbitrary.
- Build the device quaternion as an intrinsic Z, then X′, then Y″ rotation. The v1 Three.js form to code is `Euler.set(betaRad, gammaRad, alphaRad, 'ZXY')`.

Store `pose = { v: 1, qConfirm: [x, y, z, w] }`. Camera position is `N * 1.2` for the rest of the session. Camera quaternion each frame is the live device quaternion. Position does not change after confirm.

The combined heading formula and the `ZXY` argument order are the v1 model, not a result from this phone. Phase 4 checks them. Gravity tilt is the stable part. Compass yaw drifts near metal and walks over time. The plane yaws with it. Walking closer does not enlarge a photo.

There is no Set wall reset in v1. Repeating that check means clearing the site’s Safari data.

## Hold, drop, glow, pinch, group snap

- A DOM dot marks every canvas touch.
- A tap that ends before the hold does nothing else.
- Hold starts at 280 ms if the finger stayed inside 12 px. The photo is parented to the camera at local `(fingerX, fingerY, -0.6)`. Finger motion changes camera-space X and Y only. Phone rotation moves the camera, so the photo moves in the world.
- While held, `d = dot(N, worldPosition)`. Glow when `abs(d) <= snapDistanceM`. The mesh does not jump.
- Release unparents and copies the world matrix. If it was glowing, `position -= N * d` and the photo’s facing axis aligns to `N`, keeping twist around `N`. Otherwise the baked pose stays, including tilt.
- Pinch: two pointers, scale by the change in finger distance, around the photo center, clamp 0.25–4. A second finger during a hold scales the carried photo. Pinch does not start a carry.
- Delete is a drag that starts before the hold timer and enters the bottom 18% of `visualViewport`. After 180 ms the photo desaturates and turns translucent. Release there opens confirm. Dragging back up restores color and the normal gestures. A photo already held does not delete.
- Double tap: two taps on the same photo inside 300 ms, neither of which became a hold. Opens center crop.
- Group snap does not read `snapDistanceM`. A named load of more than one photo sets `needsGroupSnap`. The first hold parents the group to the camera at 0.6 m. Release always projects the group origin onto the plane and aligns the group axis to `N`. Local offsets stay. The flag clears. The next hold moves one photo.

Touch, from MDN, to implement: `touch-action: none` on the canvas; `touch-action: manipulation` on sheets and buttons; `touchstart` and `touchmove` on the canvas with `{ passive: false }` and `preventDefault()` during a wall gesture. On `window`, `document`, and `body` those listeners default to passive. On `pointercancel`, commit the last position and scale and release pointer capture.

Whether iOS still steals a gesture that only sets `touch-action` is a phone test, not a settled fact.

Safe area: pad with `max(16px, env(safe-area-inset-*))`, fallback padding first so an unknown `env()` does not drop the rule.

## IndexedDB

Database `photo-wall`, version `1`. Records carry `schemaVersion: 1`.

- `meta` key `session`: `{ schemaVersion, currentWallId: 'current', dirty }`
- `walls` key `id`: `{ id, kind: 'current' | 'named', name, createdAt, updatedAt, pose, needsGroupSnap, thumbnail }`. `thumbnail` is an optional JPEG blob on named saves only.
- `photos` key `id`, index `wallId`: `{ id, wallId, blob, mime, width, height, sizeChoice, crop, transform, order }`
- `sizeChoice`: `'small' | 'standard' | 'original'`
- `crop`: `'original' | 'square' | '4:5' | '16:9'`
- `transform` is wall-local meters: `{ x, y, z, qx, qy, qz, qw, scale }`. A stuck photo has `z: 0`.

A named save copies the current wall and every photo, blobs included. Opening one while `dirty` asks first, then replaces `current` and sets `needsGroupSnap` when the save has more than one photo. `dirty` becomes true on add, move, scale, crop, delete, or a new confirm, and false after a successful named save.

`QuotaExceededError`: stop, say this phone could not store that photo, leave existing records, do not retry. Any failed open or write in a session that cannot persist: “This browser session can’t keep the wall.” Do not probe for private mode.

The Saved sheet says the saves live in this Safari tab.

Thumbnail: render-target JPEG, long edge 480, quality 0.8, taken inside the save function. Do not `toBlob` the live canvas. With `preserveDrawingBuffer: false`, a read after the drawing call returns is not a stable image.

## Image pipeline

```html
<input type="file" accept="image/*">
```

No `capture`. No `multiple`. Clear `value` after `change`.

Small and Standard: `createImageBitmap(file, { imageOrientation: 'from-image', resizeQuality: 'high', resizeWidth })` with 1280 or 2048, one file at a time, then `canvas.toBlob(..., 'image/jpeg', 0.85)`. The bitmap uploaded to the texture is a second `createImageBitmap` of that canvas with `imageOrientation: 'flipY'`. WebGL ignores `texture.flipY` on an ImageBitmap, and `from-image` alone draws the photo upside down. The stored JPEG stays upright. Upload, then `bitmap.close()`.

Crop is a second `createImageBitmap` on the oriented bitmap, center rectangle only. Never pass the crop rectangle and `imageOrientation` on the same call against the file.

Original stores the file blob unchanged. No resize and no JPEG pass. Decode at full pixels with `imageOrientation: 'flipY'` when making the texture, then `bitmap.close()`. Restoring a save decodes one photo after another, never with `Promise.all`.

If `createImageBitmap` rejects, say that photo could not be read. No WASM decoder. If WebGL cannot be created, say so on this screen. No flat-image fallback view.

On context loss, and on every page load, rebuild textures from the stored blobs.

## Assumptions still unmeasured

- Compass drift will move the plane.
- Original size on a large iPhone photo can reload the tab. Phase 3 treats that reload as a pass.
- A transparent canvas over the camera video worked on Daniel’s iPhone on 6 Dec 2026. Use the VideoTexture fallback only if a later check shows a black canvas with no video.
- The heading formula plus `ZXY` is not proven. Phase 4 is the test.
- Whether `accept="image/*"` returns HEIC bytes or a JPEG on today’s iOS is not proven. `file.type` is untrustworthy until a device shows the bytes. Safari 17 can decode HEIC either way.
- Private-mode IndexedDB behavior was not re-read on a WebKit policy page. Treat a failed write as above.
- iOS memory ceiling was not re-verified. Do not quote a gigabyte budget.

## Hard invariants

- Photos never leave the phone and are never committed.
- v1 rendering is Three.js WebGL, not WebGPU.
- v1 tracking does not use LiDAR, depth, or a paid tracker.
- v1 is portrait and has one view.
- Pixel ratio stays capped at 2, and decodes do not run in parallel.
- Only `src/scene.ts` imports `three`.
