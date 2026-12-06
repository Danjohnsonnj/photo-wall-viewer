import { bindChrome } from "./chrome";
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
import { startScene } from "./scene";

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

const setChromeVisible = bindChrome(addButton, hint);
let flow = initialFlow();
let sceneStarted = false;

function showPictureFailure(): void {
  message.hidden = false;
  message.textContent = pictureFailureText;
}

function render(): void {
  setChromeVisible(flow.status === "granted");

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

function beginScene(): void {
  if (sceneStarted) {
    return;
  }
  sceneStarted = true;
  try {
    startScene(canvas);
  } catch {
    showPictureFailure();
    return;
  }
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    showPictureFailure();
  });
}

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
