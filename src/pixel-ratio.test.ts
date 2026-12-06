import { describe, expect, it } from "vitest";
import { capPixelRatio } from "./pixel-ratio";

describe("capPixelRatio", () => {
  it("returns a finite ratio that is above 0 and at most 2", () => {
    expect(capPixelRatio(1)).toBe(1);
    expect(capPixelRatio(1.5)).toBe(1.5);
    expect(capPixelRatio(2)).toBe(2);
  });

  it("caps a ratio above 2 at 2", () => {
    expect(capPixelRatio(3)).toBe(2);
    expect(capPixelRatio(2.5)).toBeLessThanOrEqual(2);
  });

  it("returns 1 for 0", () => {
    expect(capPixelRatio(0)).toBe(1);
  });

  it("returns 1 for a negative ratio", () => {
    expect(capPixelRatio(-1)).toBe(1);
  });

  it("returns 1 for NaN", () => {
    expect(capPixelRatio(Number.NaN)).toBe(1);
  });

  it("returns 1 for Infinity", () => {
    expect(capPixelRatio(Number.POSITIVE_INFINITY)).toBe(1);
    expect(capPixelRatio(Number.NEGATIVE_INFINITY)).toBe(1);
  });
});
