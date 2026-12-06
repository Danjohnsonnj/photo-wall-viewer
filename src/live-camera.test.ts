import { describe, expect, it } from "vitest";

describe("live camera module", () => {
  it("does not call getUserMedia when the module is imported", async () => {
    let calls = 0;
    const previous = globalThis.navigator;
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: {
        mediaDevices: {
          getUserMedia(): Promise<MediaStream> {
            calls += 1;
            return Promise.resolve({} as MediaStream);
          },
        },
      },
    });

    try {
      await import("./live-camera");
      expect(calls).toBe(0);
    } finally {
      Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: previous,
      });
    }
  });
});

describe("requestCameraStream", () => {
  it("asks once for a silent environment camera and returns that promise", async () => {
    const { requestCameraStream } = await import("./live-camera");
    const streamPromise = Promise.resolve({} as MediaStream);
    const seen: MediaStreamConstraints[] = [];
    const mediaDevices = {
      getUserMedia(constraints: MediaStreamConstraints): Promise<MediaStream> {
        seen.push(constraints);
        return streamPromise;
      },
    };

    const result = requestCameraStream(mediaDevices);

    expect(seen).toHaveLength(1);
    const video = seen[0]?.video;
    expect(seen[0]?.audio).toBe(false);
    expect(typeof video).toBe("object");
    expect(video && typeof video === "object" ? video.facingMode : undefined).toEqual({
      ideal: "environment",
    });
    expect(video && typeof video === "object" ? video.width : undefined).toEqual({
      ideal: 1280,
    });
    expect(video && typeof video === "object" ? video.height : undefined).toEqual({
      ideal: 720,
    });
    expect(result).toBe(streamPromise);
  });
});

describe("showStream", () => {
  it("attaches the stream, mutes the video, and returns play()", async () => {
    const { showStream } = await import("./live-camera");
    const stream = {} as MediaStream;
    const playPromise = Promise.resolve();
    const video = {
      srcObject: null as MediaStream | null,
      muted: false,
      play(): Promise<void> {
        return playPromise;
      },
    };

    const result = showStream(video as HTMLVideoElement, stream);

    expect(video.srcObject).toBe(stream);
    expect(video.muted).toBe(true);
    expect(result).toBe(playPromise);
  });
});

describe("camera copy", () => {
  it("exports the sentences the page shows", async () => {
    const copy = await import("./live-camera");

    expect(copy.explainText).toBe(
      "This page uses the camera. Safari will ask before it turns on.",
    );
    expect(copy.askButtonLabel).toBe("Turn on the camera");
    expect(copy.requestingText).toBe("Asking Safari for the camera.");
    expect(copy.retryText).toBe("Safari did not turn the camera on.");
    expect(copy.retryButtonLabel).toBe("Try again");
    expect(copy.settingsText).toBe(
      "Turn the camera on in Settings, then return to this page.",
    );
    expect(copy.pictureFailureText).toBe("This page could not start its picture.");
  });
});
