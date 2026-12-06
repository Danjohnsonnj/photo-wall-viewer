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
    source: Blob | HTMLCanvasElement,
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
      source: Blob | HTMLCanvasElement,
      options?: ImageBitmapOptions,
    ) => Promise<ImageBitmap>;
    createCanvas: (width: number, height: number) => HTMLCanvasElement;
  },
  file: Blob,
  sizeChoice: SizeChoice,
): Promise<PreparedPhoto> {
  const longEdge = resizeLongEdge(sizeChoice);
  if (longEdge === null) {
    // WebGL ignores texture.flipY for an ImageBitmap. flipY applies EXIF,
    // then the vertical flip a normal texture would have done on upload.
    const bitmap = await deps.createImageBitmap(file, {
      imageOrientation: "flipY",
    });
    return {
      sizeChoice,
      blob: file,
      width: bitmap.width,
      height: bitmap.height,
      bitmap,
    };
  }

  const decoded = await deps.createImageBitmap(file, {
    imageOrientation: "from-image",
    resizeQuality: "high",
    resizeWidth: longEdge,
  });
  try {
    const canvas = deps.createCanvas(decoded.width, decoded.height);
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Could not read that photo.");
    }
    context.drawImage(decoded, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error("Could not read that photo."));
          }
        },
        "image/jpeg",
        0.85,
      );
    });
    const bitmap = await deps.createImageBitmap(canvas, {
      imageOrientation: "flipY",
    });
    return {
      sizeChoice,
      blob,
      width: bitmap.width,
      height: bitmap.height,
      bitmap,
    };
  } finally {
    decoded.close();
  }
}
