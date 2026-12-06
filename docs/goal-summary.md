# Photo wall viewer — goal summary

Approved by Daniel on 5 Dec 2026, 11:25 PM America/New_York.

Public GitHub Pages site for mobile Safari, portrait only. Photos stay on the phone. Siri and voice are out of scope.

## v1

The screen is the live camera. One Add button. A hint until the first photo. If the camera is denied, explain and offer one retry from a tap, then point to Settings. No second view.

Add one photo at a time. A sheet then offers Small (1280), Standard (2048, preselected), or Original, and the choice is saved with the wall. Original can reload the tab.

The user sets the wall once by placing the phone flat against the real wall, in portrait, and confirming. That pose is the invisible plane. Hold a photo to move it. Phone motion is part of that move. A visible mark shows the touch landed. Release drops it. If it is close to that plane, it glows, and release sticks it there. Snap distance is tuned later. Pinch scales. Double tap opens edit. v1 edit is center crop: original, square, 4:5, 16:9. A single tap does nothing.

Drag to the bottom, wait, and the photo fades. Release asks to confirm delete. Drag back up cancels.

The arrangement is stored on this phone. Named saves can include a screenshot thumbnail taken in the app. Opening a save warns if the current wall is unsaved. After a multi-photo load, the first hold snaps the group to the invisible wall. That wall is never drawn. A real plane can replace it later. No paid tracker. No multi-select mode.

## Later

More crop ratios, portrait and landscape crops, free-form crop, sliding the crop window, a free positional tracker, landscape layout, multi-select.

## Stack to build against

Vite, TypeScript, Three.js on WebGL, native camera, file input, createImageBitmap, and IndexedDB. GitHub Pages. Photos never uploaded.
