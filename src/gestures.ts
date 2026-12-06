import {
  holdDelayMs,
  holdPointerDown,
  holdPointerMove,
  holdPointerUp,
  type HoldState,
} from "./hold";

const holdDistanceM = 0.6;
const halfFovRadians = (25 * Math.PI) / 180;

export interface LocalPoint {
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

export interface ViewSize {
  width: number;
  height: number;
}

export function fingerToLocal(
  clientX: number,
  clientY: number,
  width: number,
  height: number,
): LocalPoint {
  if (width <= 0 || height <= 0) {
    return { x: 0, y: 0, z: -holdDistanceM };
  }
  const ndcX = (clientX / width) * 2 - 1;
  const ndcY = -((clientY / height) * 2 - 1);
  const halfHeight = holdDistanceM * Math.tan(halfFovRadians);
  const halfWidth = halfHeight * (width / height);
  const localX = ndcX * halfWidth;
  const localY = ndcY * halfHeight;
  return {
    x: localX === 0 ? 0 : localX,
    y: localY === 0 ? 0 : localY,
    z: -holdDistanceM,
  };
}

export function pickPhoto(
  photos: readonly ProjectedPhoto[],
  clientX: number,
  clientY: number,
): string | null {
  let bestId: string | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const photo of photos) {
    const dx = clientX - photo.centerX;
    const dy = clientY - photo.centerY;
    if (Math.abs(dx) > photo.halfWidthPx || Math.abs(dy) > photo.halfHeightPx) {
      continue;
    }
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) {
      bestDistance = distance;
      bestId = photo.id;
    }
  }
  return bestId;
}

export interface GestureHandlers {
  onHold(photoId: string, local: LocalPoint): void;
  onMove(local: LocalPoint): void;
  onRelease(): void;
  onMark(clientX: number, clientY: number, visible: boolean): void;
}

export interface GestureSession {
  pointerDown(clientX: number, clientY: number, timeMs: number): void;
  pointerMove(clientX: number, clientY: number, timeMs: number): void;
  advance(timeMs: number): void;
  pointerUp(timeMs: number): void;
  pointerCancel(): void;
}

export function createGestureSession(
  photos: () => readonly ProjectedPhoto[],
  viewSize: () => ViewSize,
  handlers: GestureHandlers,
): GestureSession {
  let hold: HoldState | null = null;
  let tracking = false;
  let photoId: string | null = null;
  let fingerX = 0;
  let fingerY = 0;

  const localPoint = (): LocalPoint => {
    const size = viewSize();
    return fingerToLocal(fingerX, fingerY, size.width, size.height);
  };

  const commit = (next: HoldState): void => {
    if (!hold) {
      hold = next;
      return;
    }
    const wasHeld = hold.held;
    if (!wasHeld && next.held) {
      photoId = pickPhoto(photos(), fingerX, fingerY);
      if (photoId !== null) {
        handlers.onHold(photoId, localPoint());
      }
    } else if (wasHeld && next.held && photoId !== null) {
      handlers.onMove(localPoint());
    }
    hold = next;
  };

  const finish = (): void => {
    if (!tracking || !hold) {
      return;
    }
    const shouldRelease = hold.held && photoId !== null;
    hold = holdPointerUp(hold);
    tracking = false;
    photoId = null;
    handlers.onMark(fingerX, fingerY, false);
    if (shouldRelease) {
      handlers.onRelease();
    }
  };

  return {
    pointerDown(clientX, clientY, timeMs): void {
      fingerX = clientX;
      fingerY = clientY;
      photoId = null;
      tracking = true;
      hold = holdPointerDown(clientX, clientY, timeMs);
      handlers.onMark(clientX, clientY, true);
    },
    pointerMove(clientX, clientY, timeMs): void {
      fingerX = clientX;
      fingerY = clientY;
      if (!tracking || !hold) {
        return;
      }
      handlers.onMark(clientX, clientY, true);
      commit(holdPointerMove(hold, clientX, clientY, timeMs));
    },
    advance(timeMs): void {
      if (!tracking || !hold || hold.phase !== "pending") {
        return;
      }
      commit(holdPointerMove(hold, fingerX, fingerY, timeMs));
    },
    pointerUp(): void {
      finish();
    },
    pointerCancel(): void {
      finish();
    },
  };
}

export interface GestureTarget {
  addEventListener(
    type: string,
    listener: (event: Event) => void,
    options?: AddEventListenerOptions | boolean,
  ): void;
  removeEventListener(type: string, listener: (event: Event) => void): void;
  setPointerCapture?(pointerId: number): void;
  releasePointerCapture?(pointerId: number): void;
}

export interface GestureClock {
  now(): number;
  schedule(callback: () => void, delayMs: number): number;
  cancel(id: number): void;
}

interface PointerParts {
  pointerId: number;
  clientX: number;
  clientY: number;
}

function pointerParts(event: Event): PointerParts | null {
  if (!("pointerId" in event) || !("clientX" in event) || !("clientY" in event)) {
    return null;
  }
  const candidate = event as Event & {
    pointerId: unknown;
    clientX: unknown;
    clientY: unknown;
  };
  if (
    typeof candidate.pointerId !== "number" ||
    typeof candidate.clientX !== "number" ||
    typeof candidate.clientY !== "number"
  ) {
    return null;
  }
  return {
    pointerId: candidate.pointerId,
    clientX: candidate.clientX,
    clientY: candidate.clientY,
  };
}

export function bindCanvasGestures(
  target: GestureTarget,
  session: GestureSession,
  clock: GestureClock,
): () => void {
  let fingerDown = false;
  let activePointer: number | null = null;
  let timer: number | null = null;

  const clearTimer = (): void => {
    if (timer === null) {
      return;
    }
    clock.cancel(timer);
    timer = null;
  };

  const onPointerDown = (event: Event): void => {
    const pointer = pointerParts(event);
    if (!pointer || activePointer !== null) {
      return;
    }
    activePointer = pointer.pointerId;
    fingerDown = true;
    session.pointerDown(pointer.clientX, pointer.clientY, clock.now());
    clearTimer();
    timer = clock.schedule(() => {
      timer = null;
      session.advance(clock.now());
    }, holdDelayMs);
    try {
      target.setPointerCapture?.(pointer.pointerId);
    } catch {
      // The pointer can end before capture is requested.
    }
  };

  const onPointerMove = (event: Event): void => {
    const pointer = pointerParts(event);
    if (!pointer || pointer.pointerId !== activePointer) {
      return;
    }
    session.pointerMove(pointer.clientX, pointer.clientY, clock.now());
  };

  const endPointer = (event: Event, cancel: boolean): void => {
    const pointer = pointerParts(event);
    if (!pointer || pointer.pointerId !== activePointer) {
      return;
    }
    clearTimer();
    activePointer = null;
    fingerDown = false;
    if (cancel) {
      session.pointerCancel();
    } else {
      session.pointerUp(clock.now());
    }
    try {
      target.releasePointerCapture?.(pointer.pointerId);
    } catch {
      // Capture may already have been released.
    }
  };

  const onPointerUp = (event: Event): void => {
    endPointer(event, false);
  };

  const onPointerCancel = (event: Event): void => {
    endPointer(event, true);
  };

  const onTouchStart = (event: Event): void => {
    fingerDown = true;
    event.preventDefault();
  };

  const onTouchMove = (event: Event): void => {
    if (fingerDown) {
      event.preventDefault();
    }
  };

  const onTouchEnd = (): void => {
    fingerDown = false;
  };

  const listen = (
    type: string,
    listener: (event: Event) => void,
    options?: AddEventListenerOptions,
  ): void => {
    target.addEventListener(type, listener, options);
  };

  listen("pointerdown", onPointerDown);
  listen("pointermove", onPointerMove);
  listen("pointerup", onPointerUp);
  listen("pointercancel", onPointerCancel);
  listen("touchstart", onTouchStart, { passive: false });
  listen("touchmove", onTouchMove, { passive: false });
  listen("touchend", onTouchEnd);
  listen("touchcancel", onTouchEnd);

  return () => {
    clearTimer();
    target.removeEventListener("pointerdown", onPointerDown);
    target.removeEventListener("pointermove", onPointerMove);
    target.removeEventListener("pointerup", onPointerUp);
    target.removeEventListener("pointercancel", onPointerCancel);
    target.removeEventListener("touchstart", onTouchStart);
    target.removeEventListener("touchmove", onTouchMove);
    target.removeEventListener("touchend", onTouchEnd);
    target.removeEventListener("touchcancel", onTouchEnd);
  };
}
