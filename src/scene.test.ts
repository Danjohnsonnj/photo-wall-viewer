import { describe, expect, it } from "vitest";
import { configurePhotoTexture, photoPlaneSize, photoZ } from "./scene";

describe("photoPlaneSize", () => {
  it("keeps a wide photo's long edge at 0.40 meters", () => {
    expect(photoPlaneSize(4000, 2000)).toEqual({ width: 0.4, height: 0.2 });
  });

  it("keeps a tall photo's long edge at 0.40 meters", () => {
    expect(photoPlaneSize(2000, 4000)).toEqual({ width: 0.2, height: 0.4 });
  });

  it("keeps a square photo at 0.40 meters on both edges", () => {
    expect(photoPlaneSize(1000, 1000)).toEqual({ width: 0.4, height: 0.4 });
  });
});

describe("photoZ", () => {
  it("places the first photo at 0.6 meters in front of the camera", () => {
    expect(photoZ(0)).toBe(-0.6);
  });

  it("steps each later photo 0.001 meters toward the camera", () => {
    expect(photoZ(1)).toBe(-0.6 + 0.001);
    expect(photoZ(2)).toBe(-0.6 + 0.002);
  });
});

describe("configurePhotoTexture", () => {
  it("leaves texture.flipY false because an ImageBitmap is flipped at creation", () => {
    const texture = { flipY: true, colorSpace: "", needsUpdate: false };

    configurePhotoTexture(texture);

    expect(texture.flipY).toBe(false);
    expect(texture.colorSpace).toBe("srgb");
    expect(texture.needsUpdate).toBe(true);
  });
});
