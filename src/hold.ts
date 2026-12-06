export const holdDelayMs = 280;
export const holdSlopPx = 12;

export type HoldPhase = "idle" | "pending" | "held" | "cancelled";

export interface HoldState {
  phase: HoldPhase;
  held: boolean;
  x: number;
  y: number;
  originX: number;
  originY: number;
  downAtMs: number;
}

function distance(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

export function holdPointerDown(x: number, y: number, timeMs: number): HoldState {
  return {
    phase: "pending",
    held: false,
    x,
    y,
    originX: x,
    originY: y,
    downAtMs: timeMs,
  };
}

export function holdPointerMove(
  state: HoldState,
  x: number,
  y: number,
  timeMs: number,
): HoldState {
  if (state.phase === "pending") {
    if (distance(x, y, state.originX, state.originY) > holdSlopPx) {
      return {
        ...state,
        phase: "cancelled",
        held: false,
        x: state.originX,
        y: state.originY,
      };
    }
    if (timeMs - state.downAtMs >= holdDelayMs) {
      return { ...state, phase: "held", held: true, x, y };
    }
    return { ...state, x: state.originX, y: state.originY };
  }
  if (state.phase === "held") {
    return { ...state, x, y };
  }
  return state;
}

export function holdPointerUp(state: HoldState): HoldState {
  return { ...state, phase: "idle", held: false };
}
