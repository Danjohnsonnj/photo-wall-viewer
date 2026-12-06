import { describe, expect, it } from "vitest";
import {
  holdDelayMs,
  holdPointerDown,
  holdPointerMove,
  holdPointerUp,
  holdSlopPx,
} from "./hold";

describe("hold constants", () => {
  it("starts a hold at 280 milliseconds inside 12 pixels", () => {
    expect(holdDelayMs).toBe(280);
    expect(holdSlopPx).toBe(12);
  });
});

describe("holdPointerDown", () => {
  it("starts a candidate and is not held", () => {
    const state = holdPointerDown(40, 50, 1000);

    expect(state.phase).toBe("pending");
    expect(state.held).toBe(false);
    expect(state.x).toBe(40);
    expect(state.y).toBe(50);
  });
});

describe("holdPointerUp", () => {
  it("does not set held when the pointer lifts before 280 ms", () => {
    const down = holdPointerDown(10, 20, 0);
    const moved = holdPointerMove(down, 12, 21, 279);

    const up = holdPointerUp(moved);

    expect(moved.held).toBe(false);
    expect(up.held).toBe(false);
    expect(up.phase).toBe("idle");
  });

  it("clears held after a hold", () => {
    const down = holdPointerDown(10, 20, 0);
    const held = holdPointerMove(down, 10, 20, holdDelayMs);

    const up = holdPointerUp(held);

    expect(held.held).toBe(true);
    expect(up.held).toBe(false);
    expect(up.phase).toBe("idle");
  });
});

describe("holdPointerMove", () => {
  it("becomes held when the finger stays inside 12 px until 280 ms", () => {
    const down = holdPointerDown(0, 0, 0);

    const held = holdPointerMove(down, 12, 0, holdDelayMs);

    expect(held.held).toBe(true);
    expect(held.phase).toBe("held");
  });

  it("cancels the candidate when the finger moves farther than 12 px before 280 ms", () => {
    const down = holdPointerDown(0, 0, 0);

    const cancelled = holdPointerMove(down, 12.1, 0, 100);
    const later = holdPointerMove(cancelled, 12.1, 0, holdDelayMs);

    expect(cancelled.phase).toBe("cancelled");
    expect(cancelled.held).toBe(false);
    expect(later.held).toBe(false);
  });

  it("applies position changes only while held", () => {
    const down = holdPointerDown(0, 0, 0);
    const before = holdPointerMove(down, 4, 3, 100);

    expect(before.held).toBe(false);
    expect(before.x).toBe(0);
    expect(before.y).toBe(0);

    const held = holdPointerMove(before, 4, 3, holdDelayMs);
    const dragged = holdPointerMove(held, 30, -8, 400);

    expect(held.x).toBe(4);
    expect(held.y).toBe(3);
    expect(dragged.held).toBe(true);
    expect(dragged.x).toBe(30);
    expect(dragged.y).toBe(-8);

    const cancelled = holdPointerMove(down, 20, 0, 50);
    const afterCancel = holdPointerMove(cancelled, 40, 10, 500);

    expect(afterCancel.held).toBe(false);
    expect(afterCancel.x).toBe(0);
    expect(afterCancel.y).toBe(0);
  });
});
