import { describe, expect, it } from "vitest";
import { deny, grant, initialFlow, tapAsk } from "./permission";

describe("initialFlow", () => {
  it("starts on explain before any camera request", () => {
    expect(initialFlow()).toEqual({
      status: "explain",
      attempt: 0,
      view: "camera",
    });
  });
});

describe("tapAsk", () => {
  it("moves from explain to requesting on the first tap", () => {
    expect(tapAsk(initialFlow())).toEqual({
      status: "requesting",
      attempt: 1,
      view: "camera",
    });
  });

  it("uses the retry tap as the only second request", () => {
    const retry = deny(tapAsk(initialFlow()));
    const second = tapAsk(retry);

    expect(second).toEqual({
      status: "requesting",
      attempt: 2,
      view: "camera",
    });
    expect(tapAsk(second)).toBe(second);
  });

  it("does not ask again from settings", () => {
    const settings = deny(tapAsk(deny(tapAsk(initialFlow()))));

    expect(tapAsk(settings)).toBe(settings);
    expect(settings.attempt).toBe(2);
  });
});

describe("grant", () => {
  it("ends the flow when the camera is granted", () => {
    const granted = grant(tapAsk(initialFlow()));

    expect(granted.status).toBe("granted");
    expect(tapAsk(granted)).toBe(granted);
    expect(deny(granted)).toBe(granted);
  });

  it("does not grant unless a request is in progress", () => {
    const explain = initialFlow();

    expect(grant(explain)).toBe(explain);
  });
});

describe("deny", () => {
  it("offers one retry after the first denial", () => {
    const retry = deny(tapAsk(initialFlow()));

    expect(retry.status).toBe("retry");
    expect(retry.view).toBe("camera");
  });

  it("stops at settings after the second denial and does not ask a third time", () => {
    const settings = deny(tapAsk(deny(tapAsk(initialFlow()))));

    expect(settings).toEqual({
      status: "settings",
      attempt: 2,
      view: "camera",
    });
    expect(tapAsk(settings)).toBe(settings);
  });

  it("does not deny unless a request is in progress", () => {
    const explain = initialFlow();

    expect(deny(explain)).toBe(explain);
  });
});

describe("view", () => {
  it("keeps every state on the camera view", () => {
    const explain = initialFlow();
    const requesting = tapAsk(explain);
    const granted = grant(requesting);
    const retry = deny(requesting);
    const secondRequest = tapAsk(retry);
    const settings = deny(secondRequest);

    expect(explain.view).toBe("camera");
    expect(requesting.view).toBe("camera");
    expect(granted.view).toBe("camera");
    expect(retry.view).toBe("camera");
    expect(secondRequest.view).toBe("camera");
    expect(settings.view).toBe("camera");
  });
});
