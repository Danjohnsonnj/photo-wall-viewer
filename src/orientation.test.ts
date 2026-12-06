import { describe, expect, it } from "vitest";
import {
  orientationQuaternion,
  readingFromOrientationEvent,
  requestCompass,
} from "./orientation";

describe("requestCompass", () => {
  it("calls requestPermission with true when it exists", async () => {
    const calls: unknown[][] = [];
    const orientation = {
      requestPermission: (...args: unknown[]) => {
        calls.push(args);
        return Promise.resolve("granted");
      },
    };

    await requestCompass(orientation);

    expect(calls).toEqual([[true]]);
  });

  it("calls requestPermission once with no argument when the true call rejects", async () => {
    const calls: unknown[][] = [];
    const orientation = {
      requestPermission: (...args: unknown[]) => {
        calls.push(args);
        if (calls.length === 1) {
          return Promise.reject(new Error("absolute unsupported"));
        }
        return Promise.resolve("granted");
      },
    };

    await requestCompass(orientation);

    expect(calls).toEqual([[true], []]);
  });

  it("resolves without calling when requestPermission does not exist", async () => {
    await expect(requestCompass({})).resolves.toBeUndefined();
    await expect(requestCompass(undefined)).resolves.toBeUndefined();
  });
});

describe("readingFromOrientationEvent", () => {
  it("keeps a numeric compass heading and drops a missing one", () => {
    expect(
      readingFromOrientationEvent({
        alpha: 1,
        beta: 2,
        gamma: 3,
        webkitCompassHeading: 40,
      }).webkitCompassHeading,
    ).toBe(40);
    expect(
      readingFromOrientationEvent({
        alpha: null,
        beta: null,
        gamma: null,
      }).webkitCompassHeading,
    ).toBeNull();
  });
});

describe("orientationQuaternion", () => {
  it("returns a quaternion with x, y, z, and w", () => {
    expect(
      orientationQuaternion({
        alpha: null,
        beta: null,
        gamma: null,
        webkitCompassHeading: null,
      }),
    ).toEqual({ x: 0, y: 0, z: 0, w: 1 });
  });
});
