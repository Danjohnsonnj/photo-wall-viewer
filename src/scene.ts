import { PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { capPixelRatio } from "./pixel-ratio";

export function startScene(canvas: HTMLCanvasElement): { stop(): void } {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 1, 0.1, 100);

  const fit = (): void => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(capPixelRatio(window.devicePixelRatio));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  fit();
  window.addEventListener("resize", fit);

  const onContextLost = (event: Event): void => {
    event.preventDefault();
    renderer.setAnimationLoop(null);
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  renderer.setAnimationLoop(() => {
    renderer.render(scene, camera);
  });

  return {
    stop(): void {
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", fit);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      renderer.dispose();
    },
  };
}
