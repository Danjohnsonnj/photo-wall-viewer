# Effort log

## 2026-12-06 - Session: Phase 3 passed, photos were upside down

- Happened: Daniel saw photos render in front of the camera and said the rest of the size flow was fine. Every photo was upside down. The texture bitmap now uses `imageOrientation: "flipY"`. The stored JPEG is still drawn upright.
- Verified: `npm test` and `npx tsc --noEmit` after the fix. The phone has not rechecked the new orientation yet.
- Learned: WebGL ignores `texture.flipY` when the image is an ImageBitmap. `from-image` keeps EXIF but does not flip for the GPU.
- Overwrote: HANDOFF now says implement Phase 4 only. The image pipeline in the tech brief names the flip.

## 2026-12-06 - Session: Phase 2 passed

- Happened: Published the live camera. Daniel confirmed the camera is on, Add is visible and does nothing, and the hint text is right. He waived the deny-permission steps. Add opening the camera roll waits for Phase 3.
- Verified: https://danjohnsonnj.github.io/photo-wall-viewer/ served build `6e30141`. The deploy run succeeded. A desktop load showed the explanation and did not open the camera until the button.
- Learned: the transparent canvas did not hide the camera on this iPhone, so the VideoTexture fallback was not used. Compass math is still unproven.
- Overwrote: HANDOFF now says implement Phase 3 only. Phase 2 in phases.md is done, with the deny steps waived.

## 2026-12-06 - Session: Phase 1 passed

- Happened: Published the Vite shell and Daniel passed the portrait Safari check. The page is dark, the words are Photo wall, they sit clear of the notch and the home indicator, and the page does not scroll sideways.
- Verified: https://danjohnsonnj.github.io/photo-wall-viewer/ served build `73418cb`. The deploy run succeeded. Pages `build_type` is `workflow`.
- Learned: current `gh` rejects `gh pr view --jq` unless `--json` is set. The merge oid command is `gh pr view --json mergeCommit --jq .mergeCommit.oid`. A transparent canvas over the camera video is still a phone test.
- Overwrote: HANDOFF now says implement Phase 2 only. Phase 1 in phases.md is done. The tech brief’s “app is not built” section now describes the Vite shell.

## 2026-12-06 - Session: lock the plan in the repo

- Happened: Folded the reviewed build procedure into phases.md, the module callers into the tech brief, and the Phase 1 next action into HANDOFF. The Cursor plan file stays outside the repo.
- Verified: none. The live site was not rechecked. The app was not built.
- Learned: a squash merge oid is the sha to curl, and Pages must be `workflow` before that merge or the first deploy cannot publish `dist`.
- Overwrote: HANDOFF no longer says to wait before Phase 1. Phase 1 now has the publish steps. `three` is installed in Phase 2, and only `scene.ts` may import it.

## 2026-12-06 - Session: architecture and delivery plan

- Happened: Two research passes filled the architecture and the phase split. Parent re-checked git, the live URL, the Vite Pages guide, and MDN `requestPermission`. Locked the recommendations into the tech brief and phases. Where the passes disagreed, the product brief plus the meter model won: snap starts at 0.12 m, and the first hold after a multi-photo load always seats the group.
- Verified: `HEAD` is `f0af8a5`. https://danjohnsonnj.github.io/photo-wall-viewer/ returned HTTP 200 and a Jekyll v3.10.0 README. Vite’s guide pins `base` to `/photo-wall-viewer/` and the Actions workflow SHAs now in the tech brief. MDN documents `requestPermission(true)` as the magnetometer request.
- Learned: the compass formula and a transparent canvas over the camera video are not phone-proven. Phase 4 and Phase 2 are those tests. No iPhone was run this session.
- Overwrote: tech brief “proposed architecture: not designed.” Phases no longer stop at one unsplit Build v1. The stale “app commit is `0ffbc25`” line is replaced with `f0af8a5`.

## 2026-12-06 - Session: reformat into the plan tree

- Happened: Moved the goal summary, decisions, preferences, and handoff into `docs/plans/photo-wall-viewer/`. Removed the old `docs/*.md` files so they would not stay a second copy.
- Verified: none. Pages HTTP 200 was not rechecked.
- Learned: the 5 Dec platform research note contradicts the approved product (it excludes the live camera and uses a fixed camera). It stays out of this tree.
- Overwrote: current gestures are hold-to-move, glow, stick on release, and double-tap to edit. The earlier double-tap-to-anchor rule is history only.

## 2026-12-06 - Pages published, goal already approved

- Happened: Public repo https://github.com/Danjohnsonnj/photo-wall-viewer and Pages from `main` at `/`. First published commit `0ffbc25` is README and Node gitignore only. Recorded HTTP 200 at 8:21 AM America/New_York. Local repo is this folder. The phathom checkout was not changed.
- Verified: HTTP 200 recorded in that session’s handoff. Not rechecked later.
- Learned: the live URL is the README until a real build is published.
- Overwrote: none.

## 2026-12-05 - Interview locked v1

- Happened: Daniel approved the goal summary at 11:25 PM America/New_York. Locked image sizes (Small 1280, Standard 2048 default, Original), live camera as the only view, tilt-and-compass plane with no LiDAR, center-crop presets, on-phone named saves, one photo at a time, delete-by-drag, camera-denial path, portrait only, and public Pages with no upload. Preferences: native APIs unless a library is required for performance or touch; Siri and voice are out.
- Verified: approval recorded. No app to run.
- Learned: “Sharp” was rejected as a size label because it does not say what it does. Compass drift is expected. Home-screen storage is a different database. A normal tab can lose data after about a week.
- Overwrote: double-tap-to-anchor, written earlier the same day, replaced by double-tap-to-edit plus stick-on-release when the photo is close. The stick cue is a soft glow. The photo does not move onto the wall until release. Snap distance left untuned.
