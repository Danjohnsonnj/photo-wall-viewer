import {
  deviceQuaternion,
  type DeviceQuaternion,
  type OrientationReading,
} from "./pose";

export interface CompassSource {
  requestPermission?: (...args: unknown[]) => Promise<unknown>;
}

export async function requestCompass(
  orientation: CompassSource | null | undefined,
): Promise<void> {
  const request = orientation?.requestPermission;
  if (typeof request !== "function") {
    return;
  }
  try {
    await request.call(orientation, true);
  } catch {
    await request.call(orientation);
  }
}

export function orientationQuaternion(
  reading: OrientationReading,
): DeviceQuaternion {
  return deviceQuaternion(reading);
}
