import {
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from "three";
import { capPixelRatio } from "./pixel-ratio";

const photoLongEdgeM = 0.4;
const firstPhotoZ = -0.6;
const photoZStepM = 0.001;

export function photoPlaneSize(
  width: number,
  height: number,
): { width: number; height: number } {
  if (width >= height) {
    return {
      width: photoLongEdgeM,
      height: photoLongEdgeM * (height / width),
    };
  }
  return {
    width: photoLongEdgeM * (width / height),
    height: photoLongEdgeM,
  };
}

export function photoZ(index: number): number {
  return firstPhotoZ + index * photoZStepM;
}

export function configurePhotoTexture(texture: {
  flipY: boolean;
  colorSpace: string;
  needsUpdate: boolean;
}): void {
  texture.flipY = false;
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
}

export interface SceneHandle {
  addPhoto(bitmap: ImageBitmap, width: number, height: number): void;
  stop(): void;
  onContextRestored: (() => void) | null;
}

export function startScene(canvas: HTMLCanvasElement): SceneHandle {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 1, 0.1, 100);
  const photos: Mesh[] = [];
  let photoIndex = 0;

  const fit = (): void => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(capPixelRatio(window.devicePixelRatio));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const clearPhotos = (): void => {
    for (const mesh of photos) {
      scene.remove(mesh);
      mesh.geometry.dispose();
      const material = mesh.material;
      if (material instanceof MeshBasicMaterial) {
        material.map?.dispose();
        material.dispose();
      }
    }
    photos.length = 0;
    photoIndex = 0;
  };

  const handle: SceneHandle = {
    onContextRestored: null,
    addPhoto(bitmap, width, height): void {
      const size = photoPlaneSize(width, height);
      const texture = new Texture(bitmap);
      configurePhotoTexture(texture);
      try {
        if (typeof renderer.initTexture === "function") {
          renderer.initTexture(texture);
        }
      } finally {
        bitmap.close();
      }

      const material = new MeshBasicMaterial({ map: texture });
      const mesh = new Mesh(new PlaneGeometry(size.width, size.height), material);
      mesh.position.set(0, 0, photoZ(photoIndex));
      photoIndex += 1;
      scene.add(mesh);
      photos.push(mesh);
    },
    stop(): void {
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", fit);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      clearPhotos();
      renderer.dispose();
    },
  };

  const onContextLost = (event: Event): void => {
    event.preventDefault();
  };

  const onContextRestored = (): void => {
    clearPhotos();
    handle.onContextRestored?.();
  };

  fit();
  window.addEventListener("resize", fit);
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  renderer.setAnimationLoop(() => {
    renderer.render(scene, camera);
  });

  return handle;
}
