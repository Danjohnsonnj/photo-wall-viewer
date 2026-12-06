export {
  deny,
  grant,
  initialFlow,
  tapAsk,
} from "./permission";

export const explainText =
  "This page uses the camera. Safari will ask before it turns on.";
export const askButtonLabel = "Turn on the camera";
export const requestingText = "Asking Safari for the camera.";
export const retryText = "Safari did not turn the camera on.";
export const retryButtonLabel = "Try again";
export const settingsText =
  "Turn the camera on in Settings, then return to this page.";
export const pictureFailureText = "This page could not start its picture.";

export function requestCameraStream(
  mediaDevices: {
    getUserMedia(constraints: MediaStreamConstraints): Promise<MediaStream>;
  },
): Promise<MediaStream> {
  return mediaDevices.getUserMedia({
    audio: false,
    video: {
      facingMode: { ideal: "environment" },
      width: { ideal: 1280 },
      height: { ideal: 720 },
    },
  });
}

export function showStream(
  video: HTMLVideoElement,
  stream: MediaStream,
): Promise<void> {
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  return video.play();
}

export function stopStream(stream: { getTracks(): { stop(): void }[] }): void {
  for (const track of stream.getTracks()) {
    track.stop();
  }
}
