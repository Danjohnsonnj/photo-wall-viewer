import { describe, expect, it } from "vitest";
import { defaultSizeChoice, resizeLongEdge } from "./sizes";

describe("resizeLongEdge", () => {
  it("maps small to 1280", () => {
    expect(resizeLongEdge("small")).toBe(1280);
  });

  it("maps standard to 2048", () => {
    expect(resizeLongEdge("standard")).toBe(2048);
  });

  it("maps original to null", () => {
    expect(resizeLongEdge("original")).toBeNull();
  });
});

describe("defaultSizeChoice", () => {
  it("preselects standard", () => {
    expect(defaultSizeChoice).toBe("standard");
  });
});
