import { createDecodeQueue } from "./decode-queue";
import { resizeLongEdge, type SizeChoice } from "./sizes";

export type { SizeChoice };

export interface PreparedPhoto {
  sizeChoice: SizeChoice;
  blob: Blob;
  width: number;
  height: number;
  bitmap: ImageBitmap;
}

export function createPhotoPreparer(deps: {
  createImageBitmap: (
    file: Blob,
    options?: ImageBitmapOptions,
  ) => Promise<ImageBitmap>;
  createCanvas: (width: number, height: number) => HTMLCanvasElement;
}): (file: Blob, sizeChoice: SizeChoice) => Promise<PreparedPhoto> {
  const enqueue = createDecodeQueue();
  return (file, sizeChoice) => enqueue(() => prepareOne(deps, file, sizeChoice));
}

async function prepareOne(
  deps: {
    createImageBitmap: (
      file: Blob,
      options?: ImageBitmapOptions,
    ) => Promise<ImageBitmap>;
    createCanvas: (width: number, height: number) => HTMLCanvasElement;
  },
  file: Blob,
  sizeChoice: SizeChoice,
): Promise<PreparedPhoto> {
  const longEdge = resizeLongEdge(sizeChoice);
  if (longEdge === null) {
    const bitmap = await deps.createImageBitmap(file, {
      imageOrientation: "from-image",
    });
    return {
      sizeChoice,
      blob: file,
      width: bitmap.width,
      height: bitmap.height,
      bitmap,
    };
  }

  const bitmap = await deps.createImageBitmap(file, {
    imageOrientation: "from-image",
    resizeQuality: "high",
    resizeWidth: longEdge,
  });
  const canvas = deps.createCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Could not read that photo.");
  }
  context.drawImage(bitmap, 0, 0);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          bitmap.close();
          reject(new Error("Could not read that photo."));
        }
      },
      "image/jpeg",
      0.85,
    );
  });
  return {
    sizeChoice,
    blob,
    width: bitmap.width,
    height: bitmap.height,
    bitmap,
  };
}
