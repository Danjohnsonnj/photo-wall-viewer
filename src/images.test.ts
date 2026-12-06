import { describe, expect, it } from "vitest";
import { createPhotoPreparer } from "./images";

function bitmap(width: number, height: number): ImageBitmap {
  return { width, height, close() {} } as ImageBitmap;
}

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

describe("createPhotoPreparer", () => {
  it("decodes small upright, then flips a copy for the texture", async () => {
    const file = new Blob(["small"]);
    const calls: Array<ImageBitmapOptions | undefined> = [];
    const prepare = createPhotoPreparer({
      createImageBitmap: async (_file, next) => {
        calls.push(next);
        return bitmap(1280, 720);
      },
      createCanvas: () =>
        ({
          getContext: () => ({ drawImage() {} }),
          toBlob(callback: BlobCallback) {
            callback(new Blob(["jpeg"]));
          },
        }) as unknown as HTMLCanvasElement,
    });

    await prepare(file, "small");

    expect(calls[0]).toEqual({
      imageOrientation: "from-image",
      resizeQuality: "high",
      resizeWidth: 1280,
    });
    expect(calls[1]).toEqual({ imageOrientation: "flipY" });
  });

  it("decodes standard with resizeWidth 2048", async () => {
    const calls: Array<ImageBitmapOptions | undefined> = [];
    const prepare = createPhotoPreparer({
      createImageBitmap: async (_file, next) => {
        calls.push(next);
        return bitmap(2048, 1536);
      },
      createCanvas: () =>
        ({
          getContext: () => ({ drawImage() {} }),
          toBlob(callback: BlobCallback) {
            callback(new Blob(["jpeg"]));
          },
        }) as unknown as HTMLCanvasElement,
    });

    await prepare(new Blob(["standard"]), "standard");

    expect(calls[0]?.resizeWidth).toBe(2048);
  });

  it("keeps the original file and does not pass resizeWidth", async () => {
    const file = new Blob(["original-bytes"]);
    let options: ImageBitmapOptions | undefined;
    let canvases = 0;
    const prepare = createPhotoPreparer({
      createImageBitmap: async (_file, next) => {
        options = next;
        return bitmap(4032, 3024);
      },
      createCanvas: () => {
        canvases += 1;
        return {} as unknown as HTMLCanvasElement;
      },
    });

    const prepared = await prepare(file, "original");

    expect(options).toEqual({ imageOrientation: "flipY" });
    expect(options?.resizeWidth).toBeUndefined();
    expect(options?.resizeHeight).toBeUndefined();
    expect(prepared.blob).toBe(file);
    expect(canvases).toBe(0);
  });

  it("returns the jpeg from the resized bitmap for standard", async () => {
    const jpeg = new Blob(["jpeg-bytes"], { type: "image/jpeg" });
    const decoded = bitmap(2048, 1000);
    const flipped = bitmap(2048, 1000);
    let calls = 0;
    let canvasSize: { width: number; height: number } | undefined;
    let blobType: string | undefined;
    let quality: number | undefined;
    const prepare = createPhotoPreparer({
      createImageBitmap: async () => {
        calls += 1;
        return calls === 1 ? decoded : flipped;
      },
      createCanvas: (width, height) => {
        canvasSize = { width, height };
        return {
          getContext: () => ({
            drawImage() {},
          }),
          toBlob(
            callback: BlobCallback,
            type?: string,
            blobQuality?: number,
          ) {
            blobType = type;
            quality = blobQuality;
            callback(jpeg);
          },
        } as unknown as HTMLCanvasElement;
      },
    });

    const prepared = await prepare(new Blob(["photo"]), "standard");

    expect(canvasSize).toEqual({ width: 2048, height: 1000 });
    expect(blobType).toBe("image/jpeg");
    expect(quality).toBe(0.85);
    expect(prepared.blob).toBe(jpeg);
    expect(prepared.bitmap).toBe(flipped);
    expect(prepared.width).toBe(2048);
    expect(prepared.height).toBe(1000);
    expect(prepared.sizeChoice).toBe("standard");
  });

  it("does not start a second decode until the first createImageBitmap resolves", async () => {
    const gate = deferred<ImageBitmap>();
    const starts: string[] = [];
    const prepare = createPhotoPreparer({
      createImageBitmap: (file) => {
        starts.push((file as Blob).size === 1 ? "first" : "second");
        if (starts.length === 1) {
          return gate.promise;
        }
        return Promise.resolve(bitmap(4, 4));
      },
      createCanvas: () => {
        throw new Error("original does not draw");
      },
    });

    const first = prepare(new Blob(["a"]), "original");
    const second = prepare(new Blob(["bb"]), "original");

    await Promise.resolve();
    expect(starts).toEqual(["first"]);

    gate.resolve(bitmap(4, 4));
    await first;
    await second;
    expect(starts).toEqual(["first", "second"]);
  });

  it("rejects when createImageBitmap rejects", async () => {
    const prepare = createPhotoPreparer({
      createImageBitmap: async () => {
        throw new Error("unreadable");
      },
      createCanvas: () => {
        throw new Error("should not draw");
      },
    });

    await expect(prepare(new Blob(["x"]), "original")).rejects.toThrow(
      "unreadable",
    );
  });

  it("closes the bitmap when the canvas has no 2d context", async () => {
    let closed = false;
    const prepare = createPhotoPreparer({
      createImageBitmap: async () => {
        const image = bitmap(8, 8);
        image.close = () => {
          closed = true;
        };
        return image;
      },
      createCanvas: () =>
        ({
          getContext: () => null,
        }) as unknown as HTMLCanvasElement,
    });

    await expect(prepare(new Blob(["x"]), "small")).rejects.toThrow(
      "Could not read that photo.",
    );
    expect(closed).toBe(true);
  });

  it("closes the bitmap when toBlob fails", async () => {
    let closed = false;
    const prepare = createPhotoPreparer({
      createImageBitmap: async () => {
        const image = bitmap(8, 8);
        image.close = () => {
          closed = true;
        };
        return image;
      },
      createCanvas: () =>
        ({
          getContext: () => ({ drawImage() {} }),
          toBlob(callback: BlobCallback) {
            callback(null);
          },
        }) as unknown as HTMLCanvasElement,
    });

    await expect(prepare(new Blob(["x"]), "small")).rejects.toThrow(
      "Could not read that photo.",
    );
    expect(closed).toBe(true);
  });

  it("rejects when toBlob fails", async () => {
    const prepare = createPhotoPreparer({
      createImageBitmap: async () => bitmap(8, 8),
      createCanvas: () =>
        ({
          getContext: () => ({ drawImage() {} }),
          toBlob(callback: BlobCallback) {
            callback(null);
          },
        }) as unknown as HTMLCanvasElement,
    });

    await expect(prepare(new Blob(["x"]), "small")).rejects.toThrow(
      "Could not read that photo.",
    );
  });
});
