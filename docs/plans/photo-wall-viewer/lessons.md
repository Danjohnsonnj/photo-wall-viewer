---
type: Lesson
title: "Photo wall viewer lessons"
description: Curated toolkit of reusable gotchas and verify outcomes.
status: draft
generated: { by: "agent", at: "2026-12-06T10:47:00-05:00" }
---

# Lessons (reusable toolkit; accreted across sessions)

## The 5 Dec platform note is not the spec

- Context: any session that finds `photo-wall-research.md` in the old agent store, or any write-up that says the camera is fixed and live video is out of scope.
- Lesson: build from product-brief.md and tech-brief.md. The research note’s fixed camera, multi-file pick, extra crop ratios, scale slider, and “no live camera” were replaced on 5 Dec 2026. The constraints that still apply are already in the tech brief. Do not reopen the note to add a converter, a scale slider, or a second view.
- Evidence: goal summary approved 5 Dec 2026; gesture revision in the same day’s decisions. No script. The note was not copied into this tree.
- Crystallize?: no

## Project-site base is `/photo-wall-viewer/`

- Context: Vite config and the Pages workflow for this repository.
- Lesson: set `base` to `/photo-wall-viewer/`. The default `/` requests scripts at the domain root, and the project URL then looks blank. Publish `dist` with GitHub Actions after Pages source is GitHub Actions. Do not commit `dist`.
- Evidence: Vite static-deploy guide fetched 6 Dec 2026. Live URL the same day was HTTP 200 and still Jekyll v3.10.0 for the README. `.gitignore` already ignores `dist/`.
- Crystallize?: no

## Switch Pages to workflow before the first app merge

- Context: Phase 1 publish. The workflow runs on push to `main`, not on pull requests. A squash merge creates a new oid.
- Lesson: `PUT` Pages `build_type=workflow` before the first squash-merge. Later phases leave it on `workflow`. Do not wait for Actions checks on the PR. Read the merge oid with `gh pr view --json mergeCommit --jq .mergeCommit.oid`, not the branch sha and not `gh pr view --jq` alone. Poll that oid on the live URL before asking for UAT.
- Evidence: Pages `build_type` was `legacy` on 6 Dec 2026, then `workflow` before the Phase 1 merge. `gh pr view --jq` failed until `--json mergeCommit` was added. Deploy run for `73418cb` succeeded, and Daniel passed the Phase 1 phone check the same day.
- Crystallize?: no

## ImageBitmap textures flip at creation

- Context: placing a camera-roll photo on the transparent canvas.
- Lesson: pass `imageOrientation: "flipY"` when creating the bitmap that becomes the texture. WebGL ignores `texture.flipY` for an ImageBitmap, so `from-image` alone draws every photo upside down. Keep the stored JPEG upright by drawing it before that flip.
- Evidence: Three.js ImageBitmapLoader docs and WebGL’s ignored `UNPACK_FLIP_Y_WEBGL` for ImageBitmap, checked 6 Dec 2026. Daniel saw every photo upside down at `7246c3a`.
- Crystallize?: no

## Compass math is still a phone test

- Context: Phase 4 wall axes. The Phase 2 clear-canvas path already ran on Daniel’s iPhone.
- Lesson: keep the video behind the transparent canvas. Do not switch to the VideoTexture fallback unless a later phone check shows a black canvas with no video. Code the `ZXY` plus `(360 - webkitCompassHeading)` model, then believe the iPhone. One gamma-sign correction and one yaw-formula correction are allowed inside Phase 4. Do not add a third formula without asking.
- Evidence: On 6 Dec 2026 the live camera stayed visible through the canvas at `6e30141`, with Add and the hint. Compass math has not been run on a phone. MDN `requestPermission(true)` was re-read the same day.
- Crystallize?: no
