import { describe, expect, it } from "vitest";
import { deviceQuaternion } from "./pose";
import {
  configurePhotoTexture,
  createWallStage,
  photoPlaneSize,
  photoZ,
} from "./scene";

const upright = { x: 0, y: 0, z: 0, w: 1 };
const yaw90 = deviceQuaternion({
  alpha: 90,
  beta: 0,
  gamma: 0,
  webkitCompassHeading: null,
});
const gamma90 = deviceQuaternion({
  alpha: 0,
  beta: 0,
  gamma: 90,
  webkitCompassHeading: null,
});
const beta90 = deviceQuaternion({
  alpha: 0,
  beta: 90,
  gamma: 0,
  webkitCompassHeading: null,
});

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

describe("createWallStage", () => {
  it("leaves the camera where it is until the wall is confirmed", () => {
    const stage = createWallStage();

    stage.setCameraQuaternion(beta90);

    expect(stage.cameraPosition()).toEqual({ x: 0, y: 0, z: 0 });
    expect(stage.cameraQuaternion()).toEqual(upright);
    expect(stage.objectCount()).toBe(0);
  });

  it("stands the camera at N * 1.2 and does not move it when the phone turns", () => {
    const stage = createWallStage();

    stage.confirmWall(upright);
    stage.setCameraQuaternion(yaw90);

    expect(stage.cameraPosition().x).toBeCloseTo(0, 6);
    expect(stage.cameraPosition().y).toBeCloseTo(0, 6);
    expect(stage.cameraPosition().z).toBeCloseTo(1.2, 6);
    expect(stage.cameraQuaternion().z).toBeCloseTo(yaw90.z, 6);
    expect(stage.objectCount()).toBe(0);
  });

  it("replaces the camera stand when the wall is confirmed again", () => {
    const stage = createWallStage();
    const id = stage.addPlane(0.4, 0.2);
    stage.confirmWall(upright);
    const parked = stage.photoWorld(id);

    stage.confirmWall(beta90);

    expect(stage.cameraPosition().x).toBeCloseTo(0, 5);
    expect(stage.cameraPosition().y).toBeCloseTo(-1.2, 5);
    expect(stage.cameraPosition().z).toBeCloseTo(0, 5);
    expect(stage.photoWorld(id).position.x).toBeCloseTo(parked.position.x, 5);
    expect(stage.photoWorld(id).position.y).toBeCloseTo(parked.position.y, 5);
    expect(stage.photoWorld(id).position.z).toBeCloseTo(parked.position.z, 5);
  });

  it("keeps an existing photo in front of the camera at confirm, then leaves it in the world", () => {
    const stage = createWallStage();
    const id = stage.addPlane(0.4, 0.2);

    stage.confirmWall(upright);
    const parked = stage.photoWorld(id);
    stage.setCameraQuaternion(yaw90);

    expect(parked.position.z).toBeCloseTo(0.6, 5);
    expect(stage.photoWorld(id).position.z).toBeCloseTo(0.6, 5);
    expect(stage.photoWorld(id).position.x).toBeCloseTo(0, 5);
  });

  it("places a photo added after confirm in front of the camera and leaves it there", () => {
    const stage = createWallStage();
    stage.confirmWall(upright);
    stage.setCameraQuaternion(gamma90);

    const id = stage.addPlane(0.4, 0.2);
    const placed = stage.photoWorld(id);
    stage.setCameraQuaternion(upright);

    expect(placed.position.x).toBeCloseTo(-0.6, 5);
    expect(placed.position.y).toBeCloseTo(0, 5);
    expect(placed.position.z).toBeCloseTo(1.2, 5);
    expect(stage.photoWorld(id).position.x).toBeCloseTo(placed.position.x, 5);
    expect(stage.photoWorld(id).position.z).toBeCloseTo(placed.position.z, 5);
  });

  it("parents a held photo to the camera and keeps x and y motion on that plane", () => {
    const stage = createWallStage();
    const id = stage.addPlane(0.4, 0.2);
    stage.confirmWall(upright);

    stage.holdPhoto(id, 0.1, -0.05);
    stage.moveHeldPhoto(0.3, 0.2);

    expect(stage.photoParent(id)).toBe("camera");
    expect(stage.heldLocal()).toEqual({ x: 0.3, y: 0.2, z: -0.6 });
  });

  it("drops the photo in the world, including tilt, without sticking it to the wall", () => {
    const stage = createWallStage();
    const id = stage.addPlane(0.4, 0.2);
    stage.confirmWall(upright);
    stage.holdPhoto(id, 0.1, -0.05);
    stage.setCameraQuaternion(gamma90);

    const carried = stage.photoWorld(id);
    stage.releaseHeldPhoto();
    stage.setCameraQuaternion(upright);
    const dropped = stage.photoWorld(id);

    expect(stage.photoParent(id)).toBe("world");
    expect(dropped.position.x).toBeCloseTo(carried.position.x, 5);
    expect(dropped.position.y).toBeCloseTo(carried.position.y, 5);
    expect(dropped.position.z).toBeCloseTo(carried.position.z, 5);
    expect(dropped.position.y).toBeCloseTo(-0.05, 5);
    expect(dropped.quaternion.y).toBeCloseTo(gamma90.y, 5);
    expect(dropped.quaternion.w).toBeCloseTo(gamma90.w, 5);
  });

  it("projects a photo in front of the camera around its screen center", () => {
    const stage = createWallStage();
    stage.confirmWall(upright);
    stage.addPlane(0.4, 0.2);

    const [projected] = stage.projectPhotos(200, 100);
    const halfHeight = 0.6 * Math.tan((25 * Math.PI) / 180);

    expect(projected.centerX).toBeCloseTo(100, 4);
    expect(projected.centerY).toBeCloseTo(50, 4);
    expect(projected.halfWidthPx).toBeCloseTo((0.2 / (halfHeight * 2)) * 100, 3);
    expect(projected.halfHeightPx).toBeCloseTo((0.1 / halfHeight) * 50, 3);
  });
});
