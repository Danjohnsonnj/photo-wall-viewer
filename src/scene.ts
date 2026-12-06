import {
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { capPixelRatio } from "./pixel-ratio";
import { wallNormal, type DeviceQuaternion } from "./pose";

const photoLongEdgeM = 0.4;
const firstPhotoZ = -0.6;
const photoZStepM = 0.001;
const viewDistanceM = 1.2;
const holdDistanceM = 0.6;
const halfFovRadians = (25 * Math.PI) / 180;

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

export interface StageVec3 {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedPhoto {
  id: string;
  centerX: number;
  centerY: number;
  halfWidthPx: number;
  halfHeightPx: number;
}

export interface WallStage {
  scene: Scene;
  camera: PerspectiveCamera;
  cameraPosition(): StageVec3;
  cameraQuaternion(): DeviceQuaternion;
  confirmWall(quaternion: DeviceQuaternion): void;
  setCameraQuaternion(quaternion: DeviceQuaternion): void;
  setAspect(aspect: number): void;
  addPlane(width: number, height: number): string;
  place(mesh: Mesh, width: number, height: number): string;
  photoWorld(id: string): { position: StageVec3; quaternion: DeviceQuaternion };
  photoParent(id: string): "camera" | "world" | "detached";
  projectPhotos(viewWidth: number, viewHeight: number): ProjectedPhoto[];
  holdPhoto(id: string, localX: number, localY: number): void;
  moveHeldPhoto(localX: number, localY: number): void;
  releaseHeldPhoto(): void;
  heldLocal(): StageVec3 | null;
  objectCount(): number;
  clear(): Mesh[];
}

export interface SceneHandle {
  addPhoto(bitmap: ImageBitmap, width: number, height: number): void;
  stop(): void;
  onContextRestored: (() => void) | null;
  confirmWall(quaternion: DeviceQuaternion): void;
  setCameraQuaternion(quaternion: DeviceQuaternion): void;
  projectPhotos(viewWidth: number, viewHeight: number): ProjectedPhoto[];
  holdPhoto(id: string, localX: number, localY: number): void;
  moveHeldPhoto(localX: number, localY: number): void;
  releaseHeldPhoto(): void;
}

interface PhotoEntry {
  id: string;
  mesh: Mesh;
  width: number;
  height: number;
}

function projectCameraPoint(
  x: number,
  y: number,
  z: number,
  viewWidth: number,
  viewHeight: number,
): { x: number; y: number } | null {
  const forward = Math.abs(z);
  if (forward < 1e-6) {
    return null;
  }
  const halfHeight = forward * Math.tan(halfFovRadians);
  const halfWidth = halfHeight * (viewWidth / viewHeight);
  const ndcX = x / halfWidth;
  const ndcY = y / halfHeight;
  return {
    x: ((ndcX + 1) / 2) * viewWidth,
    y: ((1 - ndcY) / 2) * viewHeight,
  };
}

export function createWallStage(): WallStage {
  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 1, 0.1, 100);
  const photos: PhotoEntry[] = [];
  const corner = new Vector3();
  let held: PhotoEntry | null = null;
  let confirmed = false;

  const findPhoto = (id: string): PhotoEntry | undefined => {
    return photos.find((photo) => photo.id === id);
  };

  const applyStand = (quaternion: DeviceQuaternion): void => {
    const normal = wallNormal(quaternion);
    camera.position.set(
      normal.x * viewDistanceM,
      normal.y * viewDistanceM,
      normal.z * viewDistanceM,
    );
    camera.quaternion.set(quaternion.x, quaternion.y, quaternion.z, quaternion.w);
    camera.updateMatrixWorld(true);
  };

  const place = (mesh: Mesh, width: number, height: number): string => {
    const id = `photo-${photos.length}`;
    mesh.position.set(0, 0, photoZ(photos.length));
    mesh.quaternion.identity();
    mesh.position.applyQuaternion(camera.quaternion);
    mesh.position.add(camera.position);
    mesh.quaternion.copy(camera.quaternion);
    scene.add(mesh);
    photos.push({ id, mesh, width, height });
    return id;
  };

  return {
    scene,
    camera,
    cameraPosition(): StageVec3 {
      return {
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z,
      };
    },
    cameraQuaternion(): DeviceQuaternion {
      return {
        x: camera.quaternion.x,
        y: camera.quaternion.y,
        z: camera.quaternion.z,
        w: camera.quaternion.w,
      };
    },
    confirmWall(quaternion): void {
      const saved = photos.map((photo) => ({
        photo,
        position: photo.mesh.position.clone(),
        quaternion: photo.mesh.quaternion.clone(),
      }));
      const first = !confirmed;
      applyStand(quaternion);
      confirmed = true;
      if (!first) {
        return;
      }
      for (const item of saved) {
        if (item.photo.mesh.parent === camera) {
          continue;
        }
        item.photo.mesh.position
          .copy(item.position)
          .applyQuaternion(camera.quaternion)
          .add(camera.position);
        item.photo.mesh.quaternion
          .copy(camera.quaternion)
          .multiply(item.quaternion);
      }
    },
    setCameraQuaternion(quaternion): void {
      if (!confirmed) {
        return;
      }
      camera.quaternion.set(
        quaternion.x,
        quaternion.y,
        quaternion.z,
        quaternion.w,
      );
      camera.updateMatrixWorld(true);
    },
    setAspect(aspect): void {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    addPlane(width, height): string {
      return place(new Mesh(new PlaneGeometry(width, height)), width, height);
    },
    place,
    photoWorld(id): { position: StageVec3; quaternion: DeviceQuaternion } {
      const photo = findPhoto(id);
      const position = new Vector3();
      const quaternion = new Quaternion();
      if (!photo) {
        return {
          position: { x: 0, y: 0, z: 0 },
          quaternion: { x: 0, y: 0, z: 0, w: 1 },
        };
      }
      photo.mesh.getWorldPosition(position);
      photo.mesh.getWorldQuaternion(quaternion);
      return {
        position: { x: position.x, y: position.y, z: position.z },
        quaternion: {
          x: quaternion.x,
          y: quaternion.y,
          z: quaternion.z,
          w: quaternion.w,
        },
      };
    },
    photoParent(id): "camera" | "world" | "detached" {
      const photo = findPhoto(id);
      if (!photo) {
        return "detached";
      }
      if (photo.mesh.parent === camera) {
        return "camera";
      }
      if (photo.mesh.parent === scene) {
        return "world";
      }
      return "detached";
    },
    projectPhotos(viewWidth, viewHeight): ProjectedPhoto[] {
      if (viewWidth <= 0 || viewHeight <= 0) {
        return [];
      }
      camera.updateMatrixWorld(true);
      const projected: ProjectedPhoto[] = [];
      for (const photo of photos) {
        photo.mesh.updateWorldMatrix(true, false);
        let minX = Number.POSITIVE_INFINITY;
        let maxX = Number.NEGATIVE_INFINITY;
        let minY = Number.POSITIVE_INFINITY;
        let maxY = Number.NEGATIVE_INFINITY;
        let inFront = false;
        const halfWidth = photo.width / 2;
        const halfHeight = photo.height / 2;
        const offsets = [
          [-halfWidth, -halfHeight],
          [halfWidth, -halfHeight],
          [halfWidth, halfHeight],
          [-halfWidth, halfHeight],
        ];
        for (const [offsetX, offsetY] of offsets) {
          corner.set(offsetX, offsetY, 0).applyMatrix4(photo.mesh.matrixWorld);
          corner.applyMatrix4(camera.matrixWorldInverse);
          if (corner.z < 0) {
            inFront = true;
          }
          const point = projectCameraPoint(
            corner.x,
            corner.y,
            corner.z,
            viewWidth,
            viewHeight,
          );
          if (!point) {
            continue;
          }
          minX = Math.min(minX, point.x);
          maxX = Math.max(maxX, point.x);
          minY = Math.min(minY, point.y);
          maxY = Math.max(maxY, point.y);
        }
        if (!inFront || !Number.isFinite(minX)) {
          continue;
        }
        projected.push({
          id: photo.id,
          centerX: (minX + maxX) / 2,
          centerY: (minY + maxY) / 2,
          halfWidthPx: (maxX - minX) / 2,
          halfHeightPx: (maxY - minY) / 2,
        });
      }
      return projected;
    },
    holdPhoto(id, localX, localY): void {
      const photo = findPhoto(id);
      if (!photo) {
        return;
      }
      camera.attach(photo.mesh);
      photo.mesh.position.set(localX, localY, -holdDistanceM);
      held = photo;
    },
    moveHeldPhoto(localX, localY): void {
      if (!held) {
        return;
      }
      held.mesh.position.x = localX;
      held.mesh.position.y = localY;
    },
    releaseHeldPhoto(): void {
      if (!held) {
        return;
      }
      scene.attach(held.mesh);
      held = null;
    },
    heldLocal(): StageVec3 | null {
      if (!held) {
        return null;
      }
      return {
        x: held.mesh.position.x,
        y: held.mesh.position.y,
        z: held.mesh.position.z,
      };
    },
    objectCount(): number {
      return scene.children.length;
    },
    clear(): Mesh[] {
      const meshes = photos.map((photo) => photo.mesh);
      for (const mesh of meshes) {
        scene.remove(mesh);
      }
      photos.length = 0;
      held = null;
      return meshes;
    },
  };
}

export function startScene(canvas: HTMLCanvasElement): SceneHandle {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  });
  renderer.setClearColor(0x000000, 0);

  const stage = createWallStage();

  const fit = (): void => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(capPixelRatio(window.devicePixelRatio));
    renderer.setSize(width, height, false);
    stage.setAspect(width / Math.max(height, 1));
  };

  const clearPhotos = (): void => {
    for (const mesh of stage.clear()) {
      mesh.geometry.dispose();
      const material = mesh.material;
      if (material instanceof MeshBasicMaterial) {
        material.map?.dispose();
        material.dispose();
      }
    }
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
      const mesh = new Mesh(
        new PlaneGeometry(size.width, size.height),
        material,
      );
      stage.place(mesh, size.width, size.height);
    },
    confirmWall(quaternion): void {
      stage.confirmWall(quaternion);
    },
    setCameraQuaternion(quaternion): void {
      stage.setCameraQuaternion(quaternion);
    },
    projectPhotos(viewWidth, viewHeight): ProjectedPhoto[] {
      return stage.projectPhotos(viewWidth, viewHeight);
    },
    holdPhoto(id, localX, localY): void {
      stage.holdPhoto(id, localX, localY);
    },
    moveHeldPhoto(localX, localY): void {
      stage.moveHeldPhoto(localX, localY);
    },
    releaseHeldPhoto(): void {
      stage.releaseHeldPhoto();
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
    renderer.render(stage.scene, stage.camera);
  });

  return handle;
}
