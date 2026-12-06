import {
  bindChrome,
  bindSetWall,
  bindSizeSheet,
  bindTouchMark,
  hintVisible,
  readFailureText,
  readingText,
} from "./chrome";
import { bindCanvasGestures, createGestureSession } from "./gestures";
import { createPhotoPreparer, type SizeChoice } from "./images";
import {
  askButtonLabel,
  deny,
  explainText,
  grant,
  initialFlow,
  pictureFailureText,
  requestCameraStream,
  requestingText,
  retryButtonLabel,
  retryText,
  settingsText,
  showStream,
  stopStream,
  tapAsk,
} from "./live-camera";
import {
  orientationQuaternion,
  readingFromOrientationEvent,
  requestCompass,
  type CompassSource,
} from "./orientation";
import { confirmPose, type OrientationReading } from "./pose";
import { startScene, type SceneHandle } from "./scene";

const videoQuery = document.querySelector("video");
if (!(videoQuery instanceof HTMLVideoElement)) {
  throw new Error("Missing camera video");
}
const video = videoQuery;

const canvasQuery = document.querySelector("canvas");
if (!(canvasQuery instanceof HTMLCanvasElement)) {
  throw new Error("Missing camera canvas");
}
const canvas = canvasQuery;

const messageQuery = document.querySelector("#message");
if (!(messageQuery instanceof HTMLElement)) {
  throw new Error("Missing camera message");
}
const message = messageQuery;

const askQuery = document.querySelector("#ask");
if (!(askQuery instanceof HTMLButtonElement)) {
  throw new Error("Missing camera ask button");
}
const askButton = askQuery;

const hintQuery = document.querySelector("#hint");
if (!(hintQuery instanceof HTMLElement)) {
  throw new Error("Missing camera hint");
}
const hint = hintQuery;

const addQuery = document.querySelector("#add");
if (!(addQuery instanceof HTMLButtonElement)) {
  throw new Error("Missing add button");
}
const addButton = addQuery;

const setWallQuery = document.querySelector("#set-wall");
if (!(setWallQuery instanceof HTMLButtonElement)) {
  throw new Error("Missing set wall button");
}
const setWallButton = setWallQuery;

const wallStatusQuery = document.querySelector("#wall-status");
if (!(wallStatusQuery instanceof HTMLElement)) {
  throw new Error("Missing wall status");
}
const wallStatus = wallStatusQuery;

const touchMarkQuery = document.querySelector("#touch-mark");
if (!(touchMarkQuery instanceof HTMLElement)) {
  throw new Error("Missing touch mark");
}
const touchMarkElement = touchMarkQuery;

const fileQuery = document.querySelector("#photo-file");
if (!(fileQuery instanceof HTMLInputElement)) {
  throw new Error("Missing photo file input");
}
const fileInput = fileQuery;

const sheetQuery = document.querySelector("#size-sheet");
if (!(sheetQuery instanceof HTMLElement)) {
  throw new Error("Missing size sheet");
}
const sizeSheet = sheetQuery;

const confirmQuery = document.querySelector("#confirm-size");
if (!(confirmQuery instanceof HTMLButtonElement)) {
  throw new Error("Missing size confirm button");
}
const confirmButton = confirmQuery;

const statusQuery = document.querySelector("#photo-status");
if (!(statusQuery instanceof HTMLElement)) {
  throw new Error("Missing photo status");
}
const photoStatus = statusQuery;

const smallLabelQuery = document.querySelector("#size-small");
const standardLabelQuery = document.querySelector("#size-standard");
const originalLabelQuery = document.querySelector("#size-original");
if (
  !(smallLabelQuery instanceof HTMLElement) ||
  !(standardLabelQuery instanceof HTMLElement) ||
  !(originalLabelQuery instanceof HTMLElement)
) {
  throw new Error("Missing size labels");
}

const standardChoiceQuery = sizeSheet.querySelector('input[value="standard"]');
if (!(standardChoiceQuery instanceof HTMLInputElement)) {
  throw new Error("Missing standard size choice");
}
const standardChoice = standardChoiceQuery;

bindSizeSheet(
  {
    small: smallLabelQuery,
    standard: standardLabelQuery,
    original: originalLabelQuery,
  },
  confirmButton,
);

const prepare = createPhotoPreparer({
  createImageBitmap: (file, options) => createImageBitmap(file, options),
  createCanvas: (width, height) => {
    const drawing = document.createElement("canvas");
    drawing.width = width;
    drawing.height = height;
    return drawing;
  },
});

interface StoredPhoto {
  blob: Blob;
  sizeChoice: SizeChoice;
  width: number;
  height: number;
}

const stored: StoredPhoto[] = [];
let pendingFile: Blob | null = null;
let busyReads = 0;
let unreadFailure = false;

const setChrome = bindChrome(addButton, hint);
const setWall = bindSetWall(setWallButton, wallStatus);
const touchMark = bindTouchMark(touchMarkElement);
let flow = initialFlow();
let sceneStarted = false;
let sceneHandle: SceneHandle | null = null;
let wallConfirmed = false;
let awaitingWall = false;
let orientationListening = false;

function showPictureFailure(): void {
  message.hidden = false;
  message.textContent = pictureFailureText;
}

function syncChrome(): void {
  const granted = flow.status === "granted";
  setChrome.setAddVisible(granted);
  setChrome.setHintVisible(granted && hintVisible(stored.length));
  setWall.setVisible(granted);
}

function render(): void {
  syncChrome();

  switch (flow.status) {
    case "explain":
      message.hidden = false;
      message.textContent = explainText;
      askButton.hidden = false;
      askButton.textContent = askButtonLabel;
      return;
    case "requesting":
      message.hidden = false;
      message.textContent = requestingText;
      askButton.hidden = true;
      return;
    case "retry":
      message.hidden = false;
      message.textContent = retryText;
      askButton.hidden = false;
      askButton.textContent = retryButtonLabel;
      return;
    case "settings":
      message.hidden = false;
      message.textContent = settingsText;
      askButton.hidden = true;
      return;
    case "granted":
      message.hidden = true;
      askButton.hidden = true;
      return;
  }
}

function showReading(): void {
  busyReads += 1;
  photoStatus.hidden = false;
  photoStatus.textContent = readingText;
}

function hideReading(): void {
  busyReads = Math.max(0, busyReads - 1);
  if (busyReads > 0) {
    photoStatus.hidden = false;
    photoStatus.textContent = readingText;
    return;
  }
  if (unreadFailure) {
    photoStatus.hidden = false;
    photoStatus.textContent = readFailureText;
    return;
  }
  photoStatus.hidden = true;
  photoStatus.textContent = "";
}

function showReadFailure(): void {
  unreadFailure = true;
  photoStatus.hidden = false;
  photoStatus.textContent = readFailureText;
}

function selectedSize(): SizeChoice {
  const selected = sizeSheet.querySelector('input[name="size"]:checked');
  if (!(selected instanceof HTMLInputElement)) {
    return "standard";
  }
  if (selected.value === "small" || selected.value === "original") {
    return selected.value;
  }
  return "standard";
}

async function placePhoto(
  file: Blob,
  sizeChoice: SizeChoice,
  record: boolean,
): Promise<boolean> {
  if (record) {
    unreadFailure = false;
  }
  showReading();
  try {
    const prepared = await prepare(file, sizeChoice);
    if (!sceneHandle) {
      prepared.bitmap.close();
      showReadFailure();
      return false;
    }
    sceneHandle.addPhoto(prepared.bitmap, prepared.width, prepared.height);
    if (record) {
      stored.push({
        blob: prepared.blob,
        sizeChoice: prepared.sizeChoice,
        width: prepared.width,
        height: prepared.height,
      });
    }
    syncChrome();
    return true;
  } catch {
    showReadFailure();
    return false;
  } finally {
    hideReading();
  }
}

async function restoreStored(): Promise<void> {
  const snapshot = stored.slice();
  let failed = false;
  for (const photo of snapshot) {
    // Small and Standard blobs are already resized JPEGs.
    const placed = await placePhoto(photo.blob, "original", false);
    if (!placed) {
      failed = true;
    }
  }
  if (failed) {
    showReadFailure();
  }
}

function compassSource(): CompassSource | undefined {
  if (typeof DeviceOrientationEvent === "undefined") {
    return undefined;
  }
  return DeviceOrientationEvent as unknown as CompassSource;
}

function applyOrientation(reading: OrientationReading): void {
  if (!sceneHandle) {
    return;
  }
  if (awaitingWall) {
    awaitingWall = false;
    wallConfirmed = true;
    const pose = confirmPose(reading);
    sceneHandle.confirmWall({
      x: pose.qConfirm[0],
      y: pose.qConfirm[1],
      z: pose.qConfirm[2],
      w: pose.qConfirm[3],
    });
    setWall.showConfirmed();
    return;
  }
  if (wallConfirmed) {
    sceneHandle.setCameraQuaternion(orientationQuaternion(reading));
  }
}

function ensureOrientationListener(): void {
  if (orientationListening) {
    return;
  }
  orientationListening = true;
  window.addEventListener("deviceorientation", (event) => {
    applyOrientation(readingFromOrientationEvent(event));
  });
}

async function confirmWallFromTap(): Promise<void> {
  if (flow.status !== "granted" || !sceneHandle) {
    return;
  }
  try {
    await requestCompass(compassSource());
  } catch {
    return;
  }
  awaitingWall = true;
  ensureOrientationListener();
}

function beginScene(): void {
  if (sceneStarted) {
    return;
  }
  sceneStarted = true;
  try {
    sceneHandle = startScene(canvas);
    sceneHandle.onContextRestored = () => {
      void restoreStored();
    };
  } catch {
    showPictureFailure();
  }
}

const gestures = createGestureSession(
  () => {
    if (!sceneHandle) {
      return [];
    }
    return sceneHandle.projectPhotos(window.innerWidth, window.innerHeight);
  },
  () => ({ width: window.innerWidth, height: window.innerHeight }),
  {
    onHold(id, local) {
      sceneHandle?.holdPhoto(id, local.x, local.y);
    },
    onMove(local) {
      sceneHandle?.moveHeldPhoto(local.x, local.y);
    },
    onRelease() {
      sceneHandle?.releaseHeldPhoto();
    },
    onMark(x, y, visible) {
      if (visible) {
        touchMark.show(x, y);
      } else {
        touchMark.hide();
      }
    },
  },
);

bindCanvasGestures(canvas, gestures, {
  now: () => performance.now(),
  schedule: (callback, delayMs) => window.setTimeout(callback, delayMs),
  cancel: (id) => window.clearTimeout(id),
});

addButton.addEventListener("click", () => {
  if (flow.status !== "granted" || !sizeSheet.hidden) {
    return;
  }
  fileInput.click();
});

setWallButton.addEventListener("click", () => {
  void confirmWallFromTap();
});

fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0] ?? null;
  fileInput.value = "";
  if (!file || flow.status !== "granted") {
    return;
  }
  pendingFile = file;
  standardChoice.checked = true;
  sizeSheet.hidden = false;
});

confirmButton.addEventListener("click", () => {
  const file = pendingFile;
  pendingFile = null;
  sizeSheet.hidden = true;
  if (!file) {
    return;
  }
  void placePhoto(file, selectedSize(), true);
});

askButton.addEventListener("click", () => {
  const next = tapAsk(flow);
  if (next === flow) {
    return;
  }
  flow = next;
  render();

  let pending: Promise<MediaStream>;
  try {
    pending = requestCameraStream(navigator.mediaDevices);
  } catch {
    flow = deny(flow);
    render();
    return;
  }

  pending.then(
    (stream) => {
      flow = grant(flow);
      render();
      showStream(video, stream).then(
        () => {
          beginScene();
        },
        () => {
          stopStream(stream);
          showPictureFailure();
        },
      );
    },
    () => {
      flow = deny(flow);
      render();
    },
  );
});

render();
