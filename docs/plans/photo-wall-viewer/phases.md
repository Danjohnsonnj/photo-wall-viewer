---
type: Phases
title: "Photo wall viewer phases"
description: UAT-gated build phases from the empty Pages site through snap-distance acceptance.
status: draft
generated: { by: "agent", at: "2026-12-06T10:47:00-05:00" }
---

# Phases

Start at [HANDOFF.md](HANDOFF.md). Architecture, constants, and schema are in [tech-brief.md](tech-brief.md). Locked behavior is in [product-brief.md](product-brief.md). Do not load the 5 Dec platform note.

**UAT owner:** Daniel, iPhone, portrait Safari. **Agent gate:** `npm test` and `npm run build`. A phase with a UAT script is not done when the commands are green. It is done when those commands are green and Daniel’s script passes on https://danjohnsonnj.github.io/photo-wall-viewer/ after that phase is on `main`.

**Delivery policy:** one pull request per phase. Merge only when the agent gate is green. Pages deploys from `main`. The next phase does not start until this phase’s UAT has passed. No Playwright. Vitest does not open a browser.

**Standing exclusions,** every phase: landscape, multi-select, extra crop ratios, free-form or sliding crop, paid tracker including 8th Wall, LiDAR or measured distance, a second view, Siri or voice, an in-app shutter, a free positional tracker, uploading or committing photos, a detected plane, a wall-reset control.

## Phase 0 - Interview and empty app

Done.

- Goal approved 5 Dec 2026. Decisions live in the product brief.
- Public repo and Pages exist. The app source does not.
- Verify, rechecked 6 Dec 2026: `HEAD` is `f0af8a5`. https://danjohnsonnj.github.io/photo-wall-viewer/ returned HTTP 200 and a Jekyll v3.10.0 README page.

## Phase 1 - Publish the Vite page

Done on 6 Dec 2026. Daniel passed the UAT below on the live URL at `73418cb`. These build steps are the record. Do not repeat them. The module table in the tech brief is the v1 end state. This phase did not add canvas, video, a file input, or `three`.

- Objective: the existing Pages URL serves a Vite + TypeScript page instead of the Jekyll README.
- Depends on: Phase 0.
- Branch: `phase-1-publish-vite-page`.

Build steps:

1. `package.json` scripts: `test` is `vitest run`, `build` is `vite build`. Dev dependencies: `vite`, `typescript`, `vitest`, with `package-lock.json`. Vitest environment `node`. TypeScript `strict`, `noEmit`, `moduleResolution` `bundler`. Verify: both scripts and the lockfile exist, and `node_modules/three` does not.
2. `src/site.ts`: `pagesBase` is `/photo-wall-viewer/`. `resolveBuildId(envSha, gitSha)` returns the trimmed env sha when it is non-empty, otherwise the trimmed git sha. Verify: `src/site.test.ts` fails if the base differs, if a non-empty env sha loses, or if a blank env sha does not fall back.
3. `vite.config.ts`: `base` is `pagesBase`. The build replaces `__PHOTO_WALL_BUILD__` with `resolveBuildId(process.env.GITHUB_SHA, git rev-parse HEAD)`. Verify: `dist/index.html` has `name="photo-wall-build"` with non-empty content, and every script and stylesheet URL starts with `/photo-wall-viewer/`.
4. `index.html` and an empty `src/main.ts`. Viewport: `width=device-width, initial-scale=1, viewport-fit=cover`. The only visible text is `Photo wall` inside `main`. `html, body`: margin 0, background `#111`, color `#f5f5f5`, height 100%. On `main`, each side is `16px` first, then `max(16px, env(safe-area-inset-top))`, and the same pair for right, bottom, and left. Do not write `safe-area-inset-*`. Verify: the built CSS contains all four `env(safe-area-inset-top|right|bottom|left)` calls, and the page does not contain `Jekyll` or `A portrait mobile Safari page that places camera-roll photos on a wall in 3D.`
5. `.github/workflows/deploy.yml` copies permissions, concurrency, the `main` push and `workflow_dispatch` triggers, and the five pinned action SHAs from the tech brief Pages section. Upload `path: './dist'`. No Vite `base` key in this file. No `.nojekyll`. Do not commit `dist/`. Verify: the file has no `base:` key and contains those SHAs and `path: './dist'`.
6. In that commit, set HANDOFF current phase to `Phase 1 - Publish the Vite page - awaiting publish check` and next action to: `Do not recreate the Vite files. If Pages build_type is not workflow, PUT build_type=workflow; on 401, 403, or 404 stop and tell Daniel to set Settings → Pages → Source → GitHub Actions. Then take the latest deploy.yml run. If its conclusion is not success, stop and do not ask for UAT. If it succeeded, poll the live URL until the body contains that run's headSha and does not contain Jekyll. On timeout stop and do not ask for UAT. When the poll matches, ask Daniel to run the Phase 1 UAT and stop.` Read process.md. Open a PR. Do not merge in this step. Verify: `npm test` and `npm run build` were green before the commit, and `git status` is clean.
7. Before merge: `gh api --method PUT /repos/Danjohnsonnj/photo-wall-viewer/pages -f build_type=workflow`. Verify: `gh api /repos/Danjohnsonnj/photo-wall-viewer/pages --jq .build_type` prints `workflow`. On 401, 403, or 404, do not merge. Stop and tell Daniel to set Settings → Pages → Source → GitHub Actions.
8. Squash-merge. Do not wait for Actions on the PR. This workflow does not run on pull requests. Verify: `gh pr view --json mergeCommit --jq .mergeCommit.oid` is the oid on `main`.
9. Poll `curl -fsS https://danjohnsonnj.github.io/photo-wall-viewer/` every 10 seconds for up to 5 minutes. Verify: the body contains `name="photo-wall-build"`, contains that merge oid, and does not contain `Jekyll`. On timeout, `gh run list --workflow=deploy.yml --limit 1` and stop. Do not send Daniel to the README.
10. Stop. Tell Daniel to run the UAT below. Do not mark the phase passed. Do not start Phase 2. Do not edit HANDOFF again until he confirms that UAT.

- UAT: open that URL in portrait Safari. Pass: one full-bleed app page, text not under the notch or home indicator, no horizontal scroll. Fail: the README sentence, a 404, or content in the unsafe area. Do not rotate the phone.
- Exit: steps 1–9, then Daniel’s UAT. When he says it passed, set HANDOFF to Phase 2 and next action `Implement Phase 2 only and stop at its human gate`, commit that, then implement Phase 2. Use the same confirm-then-advance rule after every later phase. After every later deploy, poll as in step 9 for the new merge oid before asking him to UAT.

## Phase 2 - Live camera and denial

Done on 6 Dec 2026 at `6e30141`. Daniel confirmed the live camera, the visible Add button, and the hint. Add did nothing, which is this phase. He waived the deny steps below. The VideoTexture fallback was not needed.

- Objective: the screen is the live camera, with one Add button and the hint. Denial explains, retries once from a tap, then points to Settings.
- In scope: install `three`. Add `scene.ts`, `pixel-ratio.ts`, `permission.ts`, and `live-camera.ts` as the tech-brief module table describes. `scene.ts` is the only `three` import. Add is visible and inert. Hint text is “add a photo, then hold it to move.” The hint stays, because no photo exists yet. If UAT step 3 is a black canvas, apply the VideoTexture fallback, redeploy, poll, and repeat step 3 once. Daniel still runs steps 4 and 5.
- Out of scope: a working photo, the wall, motion, and the standing exclusions.
- Depends on: Phase 1 gate.
- Automated: `npm test` proves explain-before-request, a tap moves to requesting, grant ends the flow, the first denial offers one retry, the retry tap is the only second request, the second denial shows Settings and has no third request, and no state is a second view. `npm run build`.
- UAT:
  1. Fresh load. Pass: no camera prompt until a tap, and an explanation is on screen.
  2. Tap the ask control. Pass: the system prompt appears. Fail: nothing, or a second page.
  3. Allow. Pass: the live camera fills the screen, one Add button, the hint as written. Fail: a black canvas with no video, letterboxing that leaves a second scene, or a missing button. A black canvas is fixed inside this phase by the VideoTexture fallback in the tech brief, then this step is repeated. It is not a new phase.
  4. Reset the site’s camera permission. Reload. Deny. Pass: one retry, from a tap. Fail: a prompt loop or another view.
  5. Tap retry and deny again. Pass: Settings guidance, no third prompt, no other view.
- Exit: agent gate and Daniel’s UAT.

## Phase 3 - One sized photo

Done on 6 Dec 2026 at `7246c3a`, then corrected. Daniel saw each photo render, with the size sheet and the hint behaving as specified. Every photo was upside down until the texture bitmap used `imageOrientation: "flipY"`.

- Objective: one camera-roll photo appears in front of the camera at the chosen size, and the hint leaves.
- In scope: the photo mesh inside `scene.ts`. Add `sizes.ts`, `decode-queue.ts`, and `images.ts` as the module table describes. `images.ts` must not import `three`. Do not install `three` again. One file, the size sheet (Small 1280, Standard 2048 preselected, Original), series decode. The size choice is kept in memory for a later save. Add is no longer inert.
- Out of scope: hold, pinch, wall, crop, delete, save, and the standing exclusions.
- Depends on: Phase 2 gate.
- Automated: `npm test` proves the three size mappings and that Standard is preselected, two fake decodes never overlap, the pixel-ratio helper never returns above 2, and the hint is hidden at photo count ≥ 1 and visible at 0. `npm run build`.
- UAT:
  1. Tap Add. Pass: the camera roll opens for one photo. Fail: an in-app shutter, multi-select, or an upload.
  2. Pick a normal photo. Pass: Small, Standard, and Original, Standard already selected, no “Sharp” label.
  3. Confirm Standard. Pass: the photo is in front of the camera and the hint is gone.
  4. Add another and choose Small. Pass: one-at-a-time, the new photo appears after the first decode finishes.
  5. Add again and choose Original on a large camera-roll photo. Pass: the photo appears, or the tab reloads back to the camera with no second view. Fail: a stuck spinner or any upload. Record a reload. It is a pass.
- Exit: agent gate and Daniel’s UAT. These tests do not prove HEIC bytes or a memory ceiling.

## Phase 4 - Wall, hold, and drop

- Objective: a confirmed flat portrait pose becomes the invisible wall. A held photo moves with the phone and stays where it was released.
- In scope: Set wall, `pose.ts` and `hold.ts` as pure modules, `orientation.ts` as the only compass-permission caller, `gestures.ts` as the only hold caller. The touch mark, hold, phone motion while held, and release. The wall is not drawn. No glow yet. Negate gamma only if the upright-portrait check fails, once. Switch the heading formula only if the 90° yaw check fails, once. Ask Daniel only if that retry still fails.
- Out of scope: pinch, glow, stick, crop, delete, save, and the standing exclusions.
- Depends on: Phase 3 gate. `pose.ts` must be importable by Vitest or this phase does not start.
- Automated: `npm test` proves confirm stores a quaternion and does not read depth or a tracker; a fixture reading that matches the stored pose is still the plane and a changed tilt is not; a tap does not set held, a hold does, motion applies only while held, and release clears held. `npm run build`.
- UAT:
  1. Lay the phone flat on a wall, portrait, and confirm. Pass: a short confirmation and no drawn plane.
  2. Lift the phone and touch the photo. Pass: a mark at the finger.
  3. Tap once, quickly. Pass: the photo does not move and nothing else opens.
  4. Hold, then turn and tilt. Pass: the photo moves while the finger is down, and phone motion is part of that move. Fail: the page scrolls or zooms, or the photo ignores the phone.
  5. Release, then move the phone without touching. Pass: the photo stays where it was dropped.
  6. Axis check, same session. Upright portrait: the scene’s up axis follows the top of the phone. If it fails, negate gamma once, redeploy, and repeat. A 90° clockwise yaw moves the wall the same way. If it fails, switch the heading formula once (use `webkitCompassHeading` directly as alpha), redeploy, and repeat. One correction for each failure. If the second try still fails, stop and ask Daniel. Do not invent a third formula in this phase.
- Exit: agent gate and Daniel’s UAT, including a passed axis check. To repeat step 1, clear the site’s Safari data. This gate does not prove stick.

## Phase 5 - Pinch, glow, and stick

- Objective: pinch scales the photo. Near the wall it glows, and release there sticks it. The distance is still a guess.
- In scope: pinch, glow, stick. `snap.ts` exports `snapDistanceM` of 0.12. `gestures.ts` is its only caller. The code comment says the constant is a guess until Phase 8.
- Out of scope: changing the constant for feel, crop, delete, save, and the standing exclusions.
- Depends on: Phase 4 gate.
- Automated: `npm test` proves the exported snap distance is 0.12, distance at or under it means glow and will-stick, distance over it means neither, a glowing photo’s position is unchanged until release, and a pinch factor is a finite positive number inside 0.25–4. `npm run build`.
- UAT:
  1. Hold the photo close to the wall. Pass: it glows and does not jump while the finger is down.
  2. Release while it glows, then move the phone. Pass: it stays on the wall.
  3. Hold it away until the glow is gone, then release. Pass: it does not stick.
  4. Pinch. Pass: the photo changes size and Safari does not zoom the page.
  5. Do not judge whether 0.12 m feels right. That is Phase 8.
- Exit: agent gate and Daniel’s UAT.

## Phase 6 - Crop and delete

- Objective: double-tap opens center crop. Drag to the bottom removes a photo only after confirm.
- In scope: `crop.ts` and `remove.ts` are pure. `images.ts` is the only crop caller. `gestures.ts` is the only remove caller. Original, square, 4:5 (width:height = 4:5), and 16:9 (width:height = 16:9) center crops. Delete uses the 18% / 180 ms constants in the tech brief.
- Out of scope: snap tuning, saves, and the standing exclusions.
- Depends on: Phase 5 gate.
- Automated: `npm test` proves original is the full frame, the other three crops are centered and use only those ratios, the window does not slide, drag past the bottom threshold arms delete, release while armed opens confirm and does not delete yet, confirm removes the photo, and drag back above the threshold disarms. `npm run build`.
- UAT:
  1. Double-tap. Pass: edit opens. Fail: the page zooms, or the photo sticks or moves.
  2. Choose square, then 4:5, then 16:9, then original. Pass: each crop is centered, and original restores the full frame.
  3. Drag downward. Pass: after a brief delay the photo loses color and becomes translucent. Fail: it deletes immediately.
  4. Drag back up before release. Pass: full color returns, and hold, pinch, and double-tap work again.
  5. Drag down, wait for the fade, release. Pass: confirm appears and the photo is still there.
  6. Confirm. Pass: the photo is gone. On another photo, cancel. Pass: it remains.
- Exit: agent gate and Daniel’s UAT.

## Phase 7 - Saves and group snap

- Objective: named saves on this phone, optional in-app thumbnail, unsaved warning, and a first hold after a multi-photo load that seats the group without changing spacing.
- In scope: `save-document.ts` is pure and matches the IndexedDB records in the tech brief. `db.ts` is the only persistence caller. Tests use a fake database and assert there is no `fetch`. Saved control. The sheet says the saves live in this Safari tab. Names, positions, scale, crop, size choice, optional thumbnail from the app view at save time. If the current wall is unsaved, confirm before a named save replaces it. Group snap follows the tech brief: the first hold after a multi-photo load always seats the group, and the next hold moves one photo. Group snap does not read `snapDistanceM`.
- Out of scope: sharing, accounts, upload, snap tuning, and the standing exclusions.
- Depends on: Phase 6 gate.
- Automated: `npm test` proves a save document round-trips through a fake database, the thumbnail may be absent, an edit after save is unsaved, a save clears that, replacing the current wall while unsaved requires confirm, cancel keeps the current document, the writer does not call `fetch`, a first hold after a multi-photo load moves every photo onto the plane and leaves pairwise spacing unchanged, and a second hold does not run group snap. `npm run build`.
- UAT:
  1. Place two photos, different sizes, crop one, pinch so the gap is obvious. Save a name with a thumbnail. Pass: the sheet lists that name and a thumbnail of the app view, and the sheet says the saves live in this Safari tab. Fail: a camera-roll thumbnail or a network step.
  2. Save a second name with the thumbnail declined. Pass: no thumbnail, and the first save is unchanged.
  3. Move a photo. Open the other save. Pass: confirm appears before replacement. Cancel leaves the move in place. Confirm on a second try replaces the wall.
  4. Reload the Safari tab. Pass: both names remain, and opening one restores positions, scale, crop, and size.
  5. Open the two-photo save. Hold. Pass: both photos seat on the wall, the gap looks the same, and both follow that hold. Release. Hold again. Pass: only that photo moves.
  6. Open the site from a Home Screen icon. Pass: that Saved sheet does not show the tab’s names. This checks the storage split. It is not one of the product-brief success bullets.
- Exit: agent gate and Daniel’s UAT. The 7-day eviction is not a v1 gate.

## Phase 8 - Tune snap distance

- Objective: change only `snapDistanceM` until Daniel accepts how close a photo must be before it glows and sticks.
- In scope: that constant and the one test that locks the shipped number. Comment the value with the date he accepted it.
- Out of scope: new gestures, camera, storage, group snap, the delete delay, and the standing exclusions.
- Depends on: Phase 7 gate.
- Automated: `npm test` proves under the exported constant sticks and over it does not, and the exported value equals the number Daniel accepted. `npm run build`.
- UAT:
  1. Hold a photo just off the wall, then against it. Pass, by his eye: glow starts where he can aim, and release there sticks. Fail: glow only when the photo already intersects the wall, or glow while it is obviously far.
  2. If step 1 fails, the only code change is the constant. Redeploy and repeat. Stop after two rejected values and ask him, rather than hunting a third number in this phase.
  3. Release far from the wall. Pass: no stick.
- Exit: agent gate and Daniel’s spoken accept, including if he accepts 0.12 with no edit. v1 is not closed at the end of Phase 7.

## Success criteria map

A criterion is done when the named phase’s exit gate has passed, not when its tests go green.

| Criterion | Done when |
| --- | --- |
| Live camera, one Add button, hint that leaves after the first photo | Phase 3. Phase 2 leaves the hint up on purpose. |
| Denial explains, one retry, then Settings, no second view | Phase 2 |
| Confirmed pose keeps an invisible plane via tilt and compass | Phase 5. Phase 4 stores the pose. Phase 5 is the first stuck photo on the real wall. |
| Add, size, hold, drop, pinch, and center crop | Phase 6 |
| Glow, and stick only on release | Phase 5 for the behavior. Phase 8 for the distance he accepts. |
| Drag fades, release confirms delete, drag up cancels | Phase 6 |
| Named saves, optional thumbnail, unsaved warning | Phase 7 |
| First hold after a multi-photo load snaps the group and keeps spacing | Phase 7 |

## Regression

`npm test` and `npm run build` run on every phase. Re-run earlier iPhone scripts before the later phase can exit:

- A change to `getUserMedia`, the video element, or layout that can cover the video: Phase 2.
- A change to touch listeners, `touch-action`, `preventDefault`, hold, pinch, double-tap, or drag: Phase 4, Phase 5, and Phase 6. If Phase 7 has passed and the hold path changed, also Phase 7 step 5.
- A change to IndexedDB or the save document: the Phase 7 script, including reload and the home-screen icon.
- A change to decode or the size path: Phase 3 step 5.
- Phase 8, constant only: Phase 5 steps 1–3. Do not re-run camera, crop, delete, or saves unless the diff also touches them.

A failed re-run stops the later phase.

## What stays human UAT

Vitest cannot prove these. A desktop browser cannot either.

- The system camera prompt, a live video fill, and a denial that really stops asking.
- `deviceorientation` on iOS, including the motion-permission tap.
- Compass drift against a real wall, and the gamma and yaw signs.
- Safari taking pinch or double-tap, or scrolling the page instead of moving the photo.
- Whether the glow is visible and whether the distance is aimable.
- A large Original photo reloading the tab.
- IndexedDB after a Safari reload, and an empty Home Screen store.
- WebGL context loss and the actual HEIC bytes. If either shows up, stop and record it. Do not treat it as already specified.
