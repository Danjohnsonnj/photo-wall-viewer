import { describe, expect, it } from "vitest";
import {
  bindCanvasGestures,
  createGestureSession,
  fingerToLocal,
  pickPhoto,
  type ProjectedPhoto,
} from "./gestures";

const centerPhoto: ProjectedPhoto = {
  id: "photo-a",
  centerX: 100,
  centerY: 50,
  halfWidthPx: 40,
  halfHeightPx: 30,
};

describe("fingerToLocal", () => {
  it("maps the view center onto the hold plane at z = -0.6", () => {
    expect(fingerToLocal(100, 50, 200, 100)).toEqual({ x: 0, y: 0, z: -0.6 });
  });

  it("maps the top-left corner with a 50 degree field of view", () => {
    const halfHeight = 0.6 * Math.tan((25 * Math.PI) / 180);
    const point = fingerToLocal(0, 0, 200, 100);

    expect(point.x).toBeCloseTo(-halfHeight * 2, 6);
    expect(point.y).toBeCloseTo(halfHeight, 6);
    expect(point.z).toBe(-0.6);
  });
});

describe("pickPhoto", () => {
  it("picks the closest photo whose projected size contains the finger", () => {
    const far: ProjectedPhoto = {
      id: "far",
      centerX: 0,
      centerY: 0,
      halfWidthPx: 50,
      halfHeightPx: 50,
    };
    const near: ProjectedPhoto = {
      id: "near",
      centerX: 10,
      centerY: 0,
      halfWidthPx: 50,
      halfHeightPx: 50,
    };

    expect(pickPhoto([far, near], 8, 0)).toBe("near");
  });

  it("picks nothing when the finger is outside every photo", () => {
    expect(pickPhoto([centerPhoto], 200, 50)).toBeNull();
  });
});

describe("createGestureSession", () => {
  function sessionFor(photos: ProjectedPhoto[]) {
    const held: { id: string; x: number; y: number; z: number }[] = [];
    const moved: { x: number; y: number; z: number }[] = [];
    let releases = 0;
    const marks: { x: number; y: number; visible: boolean }[] = [];
    const session = createGestureSession(
      () => photos,
      () => ({ width: 200, height: 100 }),
      {
        onHold(id, local) {
          held.push({ id, ...local });
        },
        onMove(local) {
          moved.push(local);
        },
        onRelease() {
          releases += 1;
        },
        onMark(x, y, visible) {
          marks.push({ x, y, visible });
        },
      },
    );
    return { session, held, moved, marks, releaseCount: () => releases };
  }

  it("shows a mark for a quick tap and does not hold or move a photo", () => {
    const { session, held, moved, marks, releaseCount } = sessionFor([
      centerPhoto,
    ]);

    session.pointerDown(100, 50, 0);
    session.pointerUp(100);

    expect(marks).toEqual([
      { x: 100, y: 50, visible: true },
      { x: 100, y: 50, visible: false },
    ]);
    expect(held).toEqual([]);
    expect(moved).toEqual([]);
    expect(releaseCount()).toBe(0);
  });

  it("holds the touched photo after 280 ms inside the slop", () => {
    const { session, held, moved } = sessionFor([centerPhoto]);

    session.pointerDown(100, 50, 0);
    session.advance(280);

    expect(held).toEqual([{ id: "photo-a", x: 0, y: 0, z: -0.6 }]);
    expect(moved).toEqual([]);
  });

  it("does nothing when the hold is not on a photo", () => {
    const { session, held, moved, releaseCount } = sessionFor([centerPhoto]);

    session.pointerDown(0, 0, 0);
    session.advance(280);
    session.pointerMove(10, 0, 300);

    expect(held).toEqual([]);
    expect(moved).toEqual([]);
    expect(releaseCount()).toBe(0);
  });

  it("applies finger motion only after the photo is held", () => {
    const { session, moved } = sessionFor([centerPhoto]);

    session.pointerDown(100, 50, 0);
    session.pointerMove(104, 50, 100);
    expect(moved).toEqual([]);

    session.advance(280);
    session.pointerMove(150, 50, 400);

    expect(moved).toHaveLength(1);
    expect(moved[0].z).toBe(-0.6);
    expect(moved[0].x).toBeGreaterThan(0);
    expect(moved[0].y).toBeCloseTo(0, 6);
  });

  it("cancels the candidate when the finger leaves the slop before 280 ms", () => {
    const { session, held } = sessionFor([centerPhoto]);

    session.pointerDown(100, 50, 0);
    session.pointerMove(120, 50, 50);
    session.advance(280);

    expect(held).toEqual([]);
  });

  it("releases a held photo and ignores later motion", () => {
    const { session, moved, releaseCount } = sessionFor([centerPhoto]);

    session.pointerDown(100, 50, 0);
    session.advance(280);
    session.pointerMove(140, 60, 400);
    session.pointerUp(500);
    session.pointerMove(180, 80, 600);

    expect(releaseCount()).toBe(1);
    expect(moved).toHaveLength(1);
  });

  it("keeps the last point and clears held on pointer cancel", () => {
    const { session, moved, releaseCount } = sessionFor([centerPhoto]);

    session.pointerDown(100, 50, 0);
    session.advance(280);
    session.pointerMove(140, 50, 400);
    const last = moved[0];
    session.pointerCancel();
    session.pointerMove(180, 70, 500);

    expect(releaseCount()).toBe(1);
    expect(moved).toEqual([last]);
  });
});

describe("bindCanvasGestures", () => {
  it("prevents scrolling on the canvas while a finger is down", () => {
    const listeners = new Map<
      string,
      { fn: (event: Event) => void; options?: unknown }
    >();
    const target = {
      addEventListener(
        type: string,
        fn: (event: Event) => void,
        options?: unknown,
      ) {
        listeners.set(type, { fn, options });
      },
      removeEventListener(type: string) {
        listeners.delete(type);
      },
    };
    let now = 0;
    const scheduled: { fn: () => void; ms: number }[] = [];
    const session = createGestureSession(
      () => [centerPhoto],
      () => ({ width: 200, height: 100 }),
      {
        onHold() {},
        onMove() {},
        onRelease() {},
        onMark() {},
      },
    );
    bindCanvasGestures(target, session, {
      now: () => now,
      schedule(fn, ms) {
        scheduled.push({ fn, ms });
        return scheduled.length;
      },
      cancel(id) {
        scheduled[id - 1] = { fn() {}, ms: -1 };
      },
    });

    expect(listeners.get("touchstart")?.options).toEqual({ passive: false });
    expect(listeners.get("touchmove")?.options).toEqual({ passive: false });

    let startPrevented = false;
    listeners.get("touchstart")?.fn({
      preventDefault() {
        startPrevented = true;
      },
    } as Event);
    let movePrevented = false;
    listeners.get("touchmove")?.fn({
      preventDefault() {
        movePrevented = true;
      },
    } as Event);

    expect(startPrevented).toBe(true);
    expect(movePrevented).toBe(true);

    listeners.get("pointerdown")?.fn({
      pointerId: 1,
      clientX: 100,
      clientY: 50,
    } as unknown as Event);
    expect(scheduled[0]?.ms).toBe(280);

    listeners.get("touchend")?.fn({} as Event);
    let afterUp = false;
    listeners.get("touchmove")?.fn({
      preventDefault() {
        afterUp = true;
      },
    } as Event);
    expect(afterUp).toBe(false);
  });
});
