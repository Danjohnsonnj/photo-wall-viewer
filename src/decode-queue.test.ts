import { describe, expect, it } from "vitest";
import { createDecodeQueue } from "./decode-queue";

function deferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
} {
  let resolve: (value: T) => void = () => {};
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("createDecodeQueue", () => {
  it("runs a second job only after the first finishes", async () => {
    const queue = createDecodeQueue();
    const gate = deferred<void>();
    const order: string[] = [];

    const first = queue(async () => {
      order.push("first-start");
      await gate.promise;
      order.push("first-finish");
    });
    const second = queue(async () => {
      order.push("second-start");
      order.push("second-finish");
    });

    await Promise.resolve();
    expect(order).toEqual(["first-start"]);

    gate.resolve();
    await first;
    await second;
    expect(order).toEqual([
      "first-start",
      "first-finish",
      "second-start",
      "second-finish",
    ]);
  });

  it("runs the next job after an earlier job rejects", async () => {
    const queue = createDecodeQueue();
    const gate = deferred<void>();
    const order: string[] = [];

    const first = queue(async () => {
      order.push("first-start");
      await gate.promise;
      order.push("first-finish");
      throw new Error("unreadable");
    });
    const second = queue(async () => {
      order.push("second-start");
      order.push("second-finish");
    });

    await Promise.resolve();
    expect(order).toEqual(["first-start"]);

    gate.resolve();
    await expect(first).rejects.toThrow("unreadable");
    await second;
    expect(order).toEqual([
      "first-start",
      "first-finish",
      "second-start",
      "second-finish",
    ]);
  });
});
