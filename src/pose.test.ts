import { describe, expect, it } from "vitest";
import {
  confirmPose,
  deviceQuaternion,
  matchesPlane,
  type OrientationReading,
} from "./pose";

const fixture: OrientationReading = {
  alpha: 20,
  beta: 10,
  gamma: -5,
  webkitCompassHeading: null,
};

describe("confirmPose", () => {
  it("stores a versioned quaternion and no depth, distance, or tracker", () => {
    const pose = confirmPose(fixture);

    expect(pose.v).toBe(1);
    expect(pose.qConfirm).toHaveLength(4);
    expect(pose).not.toHaveProperty("depth");
    expect(pose).not.toHaveProperty("distance");
    expect(pose).not.toHaveProperty("trackerId");
    expect(pose.qConfirm[0]).toBeCloseTo(0.09329556260918555, 6);
    expect(pose.qConfirm[1]).toBeCloseTo(-0.027673216333344484, 6);
    expect(pose.qConfirm[2]).toBeCloseTo(0.1690788242160261, 6);
    expect(pose.qConfirm[3]).toBeCloseTo(0.9807866650280934, 6);
  });
});

describe("matchesPlane", () => {
  it("matches the same fixture reading", () => {
    const pose = confirmPose(fixture);

    expect(matchesPlane(pose, fixture)).toBe(true);
  });

  it("does not match when beta increases by 30 degrees", () => {
    const pose = confirmPose(fixture);

    expect(matchesPlane(pose, { ...fixture, beta: fixture.beta + 30 })).toBe(
      false,
    );
  });
});

describe("deviceQuaternion", () => {
  it("uses a zero rotation when alpha, beta, and gamma are null", () => {
    expect(
      deviceQuaternion({
        alpha: null,
        beta: null,
        gamma: null,
        webkitCompassHeading: null,
      }),
    ).toEqual({ x: 0, y: 0, z: 0, w: 1 });
  });

  it("keeps the sign of gamma", () => {
    const q = deviceQuaternion({
      alpha: 0,
      beta: 0,
      gamma: 10,
      webkitCompassHeading: null,
    });

    expect(q.y).toBeGreaterThan(0);
    expect(q.x).toBeCloseTo(0, 6);
  });

  it("turns webkitCompassHeading into alpha as (360 - heading) mod 360", () => {
    const fromHeading = deviceQuaternion({
      alpha: 90,
      beta: 0,
      gamma: 0,
      webkitCompassHeading: 90,
    });
    const fromAlpha = deviceQuaternion({
      alpha: 270,
      beta: 0,
      gamma: 0,
      webkitCompassHeading: null,
    });
    const directHeading = deviceQuaternion({
      alpha: 90,
      beta: 0,
      gamma: 0,
      webkitCompassHeading: null,
    });

    expect(fromHeading.x).toBeCloseTo(fromAlpha.x, 6);
    expect(fromHeading.y).toBeCloseTo(fromAlpha.y, 6);
    expect(fromHeading.z).toBeCloseTo(fromAlpha.z, 6);
    expect(fromHeading.w).toBeCloseTo(fromAlpha.w, 6);
    expect(fromHeading.w).not.toBeCloseTo(directHeading.w, 6);
  });
});
