export type FlowStatus = "explain" | "requesting" | "granted" | "retry" | "settings";

export interface CameraFlow {
  status: FlowStatus;
  attempt: 0 | 1 | 2;
  view: "camera";
}

export function initialFlow(): CameraFlow {
  return { status: "explain", attempt: 0, view: "camera" };
}

export function tapAsk(flow: CameraFlow): CameraFlow {
  if (flow.status === "explain") {
    return { status: "requesting", attempt: 1, view: "camera" };
  }
  if (flow.status === "retry") {
    return { status: "requesting", attempt: 2, view: "camera" };
  }
  return flow;
}

export function grant(flow: CameraFlow): CameraFlow {
  if (flow.status !== "requesting") {
    return flow;
  }
  return { status: "granted", attempt: flow.attempt, view: "camera" };
}

export function deny(flow: CameraFlow): CameraFlow {
  if (flow.status !== "requesting") {
    return flow;
  }
  if (flow.attempt === 1) {
    return { status: "retry", attempt: 1, view: "camera" };
  }
  if (flow.attempt === 2) {
    return { status: "settings", attempt: 2, view: "camera" };
  }
  return flow;
}
