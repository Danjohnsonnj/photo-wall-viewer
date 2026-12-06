import { describe, expect, it } from "vitest";
import { pagesBase, resolveBuildId } from "./site";

describe("pagesBase", () => {
  it("is exactly /photo-wall-viewer/", () => {
    expect(pagesBase).toBe("/photo-wall-viewer/");
  });
});

describe("resolveBuildId", () => {
  it("returns the trimmed env sha when that sha is non-empty", () => {
    const envSha = "  abc123  ";
    const gitSha = "should-not-win";

    expect(resolveBuildId(envSha, gitSha)).toBe("abc123");
  });

  it("falls back to the trimmed git sha when the env sha is empty", () => {
    const envSha = "";
    const gitSha = "  deadbeef\n";

    expect(resolveBuildId(envSha, gitSha)).toBe("deadbeef");
  });

  it("falls back to the trimmed git sha when the env sha is only whitespace", () => {
    const envSha = " \n\t ";
    const gitSha = "  cafebabe  ";

    expect(resolveBuildId(envSha, gitSha)).toBe("cafebabe");
  });

  it("falls back to the trimmed git sha when the env sha is undefined", () => {
    const envSha = undefined;
    const gitSha = "  0123abcd  ";

    expect(resolveBuildId(envSha, gitSha)).toBe("0123abcd");
  });
});
