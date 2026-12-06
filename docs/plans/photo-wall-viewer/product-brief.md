---
type: ProductBrief
title: "Photo wall viewer product brief"
description: Locked v1 behavior, later scope, and boundaries for the photo wall.
status: draft
generated: { by: "agent", at: "2026-12-06T08:50:00-05:00" }
---

# Product brief - Photo wall viewer

Approved by Daniel on 5 Dec 2026. Reformatted here on 6 Dec 2026 from the goal summary, decisions, and preferences. Where two decision notes disagree, the later note in this brief is the one that stands.

## Background

There is a public GitHub Pages site. The live camera is on, and one camera-roll photo can be placed in front of it. Hold and the wall are not in yet. The person uses an iPhone in portrait Safari. Photos come from the camera roll. Nothing is uploaded.

## Goal

A portrait mobile Safari page whose screen is the live camera. The person sets one invisible wall, then places, scales, crops, and removes photos on it. The arrangement is stored on that phone. v1 is done when those flows work on an iPhone in portrait Safari.

## Rationale

The site is public so it can be opened on the phone. The photos stay on the phone because the product is a local arrangement, not a gallery service. Native browser APIs are preferred unless a library is what keeps performance stable or the touch interaction reliable.

## Locked v1 behavior

### First screen

The camera fills the screen. There is one Add button and one hint: add a photo, then hold it to move. The hint goes away after the first photo. There is no second view.

### Camera denied

Explain before the prompt. Ask for the camera from a tap. If Safari will not show the camera, explain why and offer one retry from a tap. After a denial, send the person to Settings. Do not ask in a loop.

### Set the wall

Once, the person places the phone flat against the real wall, in portrait, and confirms. That pose is an invisible plane. Later poses are compared with tilt and compass so the plane stays where the phone was. Distance is not measured. There is no LiDAR. The wall is never drawn. A real plane can replace that captured pose later.

### Add a photo

One photo at a time from the camera roll. No in-app shutter. It appears in front of the camera, ready to pick up. A sheet then offers a size, and that choice is saved with the wall:

- Small: long edge 1280. Lightest on memory.
- Standard: long edge 2048. Default, and preselected. Sharp enough for a phone wall.
- Original: keep the file’s pixels. Can reload the Safari tab on a large iPhone photo.

“Sharp” is not a label. It does not say what the choice does.

### Move, scale, stick

- A touch draws a visible mark so it is obvious the touch landed.
- A single tap does nothing else.
- Tap and hold picks the photo up. While held, it moves in 3D, and the phone’s motion is part of that move.
- Release drops it at that spot. Later camera moves do not drag it along.
- Pinch scales it.
- Near the invisible wall, the photo glows. The glow means a release will stick. The photo does not move itself onto the wall until release. Snap distance will be tuned later.
- Double tap opens edit. v1 edit is center crop: original, square, 4:5, 16:9.

An earlier rule, double-tap to anchor, is retired. Double tap opens edit.

### Remove

Drag the photo to the bottom of the screen. After a brief delay it desaturates and turns translucent. Release asks to confirm, and confirm deletes it. Drag it back up to cancel: full color returns, and normal gestures return.

### Save and open

The current arrangement is stored on this phone: photos, positions, scale, crop, and size choice. A Saved button opens a sheet of named saves and thumbnails. A save can include an optional thumbnail, a screenshot of the app view taken in the app at save time. If the current wall is unsaved, confirm before a save replaces it.

After a multi-photo load, the first hold snaps the group to the invisible wall and keeps the photos’ spacing, so the group can be posed again. Multi-select as its own mode is later.

A home-screen icon does not share the Safari tab’s storage. The Saved sheet says these saves live in this Safari tab.

## Non-goals

- Siri, voice control, and other Apple assistant features.
- A paid helper such as 8th Wall, or any paid positional tracker.
- LiDAR or measured distance.
- A second view when the camera is denied.
- Landscape layout.
- In-app shutter.
- Multi-select mode.
- More crop ratios, portrait and landscape crop variants, free-form crop, and sliding the crop window.
- A free positional tracker with real position.

## Boundaries

- Always: photos stay on the phone; portrait; one camera view; native browser APIs unless a library is what keeps performance or touch reliable.
- Ask first: accepting the snap distance (the build starts at 0.12 m and Phase 8 is the acceptance), anything in Non-goals, and a real detected plane in place of the captured pose.
- Never: upload photos; add Siri or voice; add 8th Wall or another paid tracker; add a second view; measure distance with LiDAR.

## Success criteria

On an iPhone in portrait Safari:

- The live camera fills the screen, with one Add button and a hint that leaves after the first photo.
- Camera denial explains, allows one retry from a tap, then points to Settings, and never opens a second view.
- Setting the wall by a confirmed flat portrait pose keeps an invisible plane via tilt and compass.
- One camera-roll photo can be added, sized (Small, Standard, or Original, Standard preselected), held and moved with phone motion, dropped, scaled by pinch, and center-cropped from double tap.
- A photo glows when close enough to stick, and sticks only on release.
- Drag to the bottom fades the photo; release confirms delete; drag up cancels.
- Named saves, optional in-app thumbnail, and an unsaved-wall warning work on this phone.
- After a multi-photo load, the first hold snaps the group to the invisible wall without changing spacing.
