# Decisions

## 2026-12-05 — Image size on import

Choice: a per-photo quality setting, remembered with the wall across sessions.

The three levels, with plain names:

- Small: long edge 1280. Lightest on memory.
- Standard: long edge 2048. Default. Sharp enough for a phone wall.
- Original: keep the file’s pixels. Can reload the Safari tab on a large iPhone photo.

“Sharp” was rejected as a label because it does not say what it does.

## 2026-12-05 — Moving and scaling a photo

Not option A, B, or C from the prompt. The gesture model is:

- A tap draws a visible mark so the touch is obviously registered.
- Tap and hold picks the photo up. While held, it moves in 3D space.
- Releasing leaves it at that spot in the room. Later camera moves do not drag it along.
- Pinch scales it.
- Double tap, when the photo is near a surface, anchors it to that surface and snaps across a small gap.

## 2026-12-05 — The view

The main view is a live camera feed of the room. The person looks at the screen and moves photos in real time. Rotation and position come from whatever the browser allows, directly or through a helper.

## 2026-12-05 — Tracking on iPhone

v1 is live camera plus phone tilt only. The design leaves a seam for a later free tracker with real position, the same kind of result as a paid helper, without paying for one. No 8th Wall in v1.

## 2026-12-05 — Crop

v1 is center crop with four presets: original, square, 4:5, and 16:9. Later: more ratios, portrait and landscape variants, free-form crop, and sliding the crop window.

## 2026-12-05 — Saving

The current arrangement is stored on this phone: photos, positions, scale, crop, and size choice. The user can also save named arrangements and reopen them. A save can include an optional thumbnail, a screenshot of the app view taken in the app at save time. A home-screen icon does not share the Safari tab’s storage.

## 2026-12-05 — Adding photos

One photo at a time from the camera roll. It appears in front of the camera, ready to pick up. No in-app shutter in v1.

## 2026-12-05 — Removing a photo

Drag it to the bottom of the screen. After a brief delay it desaturates and turns translucent. Releasing then asks for confirmation and deletes on confirm. Dragging it back up restores full color and normal gestures.

## 2026-12-05 — Camera unavailable

If Safari will not show the camera, explain why and offer one button to try again. There is no second view. Follow the reliable path: explain before the prompt, ask from a tap, and after a denial send the user to Settings instead of asking in a loop.

## 2026-12-05 — Orientation

v1 is portrait only.

## 2026-12-05 — First screen

Camera fills the screen. One Add button. One hint: add a photo, then hold it to move. The hint goes away after the first photo.

## 2026-12-05 — Opening a save

A Saved button opens a sheet of names and thumbnails. If the current wall is unsaved, a confirmation comes before it is replaced. After load, the first tap-and-hold snaps every photo to the nearest surface so the group can be posed again. Multi-select as its own mode is later, not v1.

## 2026-12-05 — Snap surface

v1 snaps to an imaginary wall facing the camera. Photos keep their spacing. The wall is invisible. It is only the app’s reference in space. A real plane can replace it later.

There is no LiDAR or depth in mobile Safari. The user sets the wall by placing the phone flat against the real wall, in portrait, and confirming. That pose becomes the invisible plane. Later poses are compared with tilt and compass, so the plane stays where the phone was. A later free depth or hit-test source can replace that captured pose.

## 2026-12-05 — Who can open the site

Public GitHub Pages site. Photos stay on the phone and are never uploaded.

## 2026-12-05 — When size is chosen

After each photo is picked, a sheet offers Small, Standard, and Original. Standard is preselected.

## 2026-12-05 — Gestures, revised

This replaces the earlier double-tap-to-anchor rule.

- Tap and hold moves the photo in space. The phone’s motion is part of that move.
- Releasing the hold drops it there.
- Double tap opens edit controls. v1’s control is the aspect ratio.
- A single tap does nothing yet.
- A visible response still shows that a touch was registered.
- Pinch still scales.

## 2026-12-05 — Sticking

A photo sticks when you release it close to the invisible wall. The snap distance will be tuned later. As it gets close, the photo itself shows a cue that a release will stick.

## 2026-12-05 — Snap cue

A soft glow on the photo while it is close enough that a release will stick. Chosen as the recommendation when the interview closed. The photo does not move itself onto the wall until release.
