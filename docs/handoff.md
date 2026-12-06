# Handoff — Photo wall viewer

Checked 6 Dec 2026, 8:26 AM America/New_York. Daniel approved the goal summary. The local repo and the public GitHub repo exist. Pages is published. The app is not built.

## Read first

- [Goal summary](/cursor/stores/bc-01a24958-9bbe-7c5b-8128-341b9ad4f751/docs/goal-summary.md)
- [Decisions](/cursor/stores/bc-01a24958-9bbe-7c5b-8128-341b9ad4f751/docs/decisions.md)
- [Preferences](/cursor/stores/bc-01a24958-9bbe-7c5b-8128-341b9ad4f751/preferences.md)
- Research brief: `/cursor/stores/bc-01a24958-9bbe-7c5b-8128-341b9ad4f751/internal/photo-wall-research.md` (agent notes, not a user doc)

## Product

Public GitHub Pages site, portrait, mobile Safari. Live camera is the view. Photos never leave the phone. Siri and voice are out.

Set the wall by placing the phone flat against the real wall in portrait and confirming. That pose is an invisible plane. Tilt and compass keep it there. There is no LiDAR. Distance is not measured.

Add one photo from the camera roll. Then a sheet: Small 1280, Standard 2048 (preselected), Original. Original can reload the tab. Hold to move, phone motion included, visible touch mark. Release drops. Near the plane, the photo glows and release sticks. Pinch scales. Double tap edits center crop: original, square, 4:5, 16:9. Single tap does nothing. Drag to the bottom, fade, confirm to delete, drag up to cancel.

Named saves on this phone, optional in-app screenshot thumbnail. Opening a save warns if the current wall is unsaved. First hold after a multi-photo load snaps the group to the plane. Camera denied: explain, one retry from a tap, then Settings. No second view.

## Later

More crops, free-form and pan, landscape, multi-select, a free positional tracker. No paid helper such as 8th Wall.

## Stack

Vite, TypeScript, Three.js WebGL. Native getUserMedia, file input, createImageBitmap, deviceorientation, IndexedDB. Pixel ratio cap 2. Decode in series.

## Assumptions

Compass drift will move the plane. The home-screen icon does not share the Safari tab’s storage. A normal tab can lose data after about a week.

## GitHub

Local repo: `/Users/danjohnson/Local Documents/repos/photo-wall-viewer` on the Mac. Branch `main`, commit `0ffbc25` (README and Node gitignore only). The phathom checkout was not changed.

Public repo: https://github.com/Danjohnsonnj/photo-wall-viewer
Pages: https://danjohnsonnj.github.io/photo-wall-viewer/ published from `main` at `/`. The first build finished at 8:21 AM America/New_York (commit `0ffbc25`) and the URL returns HTTP 200. That page is the README only.

## Next

Build v1 in that local repo against the decisions. Done when the flows in the goal summary work on an iPhone in portrait Safari.
