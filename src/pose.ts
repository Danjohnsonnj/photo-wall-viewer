export interface OrientationReading {
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
  webkitCompassHeading?: number | null;
}

export interface DeviceQuaternion {
  x: number;
  y: number;
  z: number;
  w: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface WallPose {
  v: 1;
  qConfirm: [number, number, number, number];
}

const degreesToRadians = Math.PI / 180;

function mod360(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

function headingDegrees(reading: OrientationReading): number {
  const heading = reading.webkitCompassHeading;
  if (typeof heading === "number" && Number.isFinite(heading) && heading >= 0) {
    return mod360(360 - heading);
  }
  if (typeof reading.alpha === "number" && Number.isFinite(reading.alpha)) {
    return reading.alpha;
  }
  return 0;
}

function degreesOrZero(value: number | null | undefined): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  return 0;
}

export function deviceQuaternion(reading: OrientationReading): DeviceQuaternion {
  const beta = degreesOrZero(reading.beta) * degreesToRadians;
  const gamma = degreesOrZero(reading.gamma) * degreesToRadians;
  const alpha = headingDegrees(reading) * degreesToRadians;
  const c1 = Math.cos(beta / 2);
  const c2 = Math.cos(gamma / 2);
  const c3 = Math.cos(alpha / 2);
  const s1 = Math.sin(beta / 2);
  const s2 = Math.sin(gamma / 2);
  const s3 = Math.sin(alpha / 2);

  return {
    x: s1 * c2 * c3 - c1 * s2 * s3,
    y: c1 * s2 * c3 + s1 * c2 * s3,
    z: c1 * c2 * s3 + s1 * s2 * c3,
    w: c1 * c2 * c3 - s1 * s2 * s3,
  };
}

export function rotateVector(
  quaternion: DeviceQuaternion,
  vector: Vec3,
): Vec3 {
  const qx = quaternion.x;
  const qy = quaternion.y;
  const qz = quaternion.z;
  const qw = quaternion.w;
  const tx = 2 * (qy * vector.z - qz * vector.y);
  const ty = 2 * (qz * vector.x - qx * vector.z);
  const tz = 2 * (qx * vector.y - qy * vector.x);
  return {
    x: vector.x + qw * tx + (qy * tz - qz * ty),
    y: vector.y + qw * ty + (qz * tx - qx * tz),
    z: vector.z + qw * tz + (qx * ty - qy * tx),
  };
}

export function wallNormal(quaternion: DeviceQuaternion): Vec3 {
  return rotateVector(quaternion, { x: 0, y: 0, z: 1 });
}

export function confirmPose(reading: OrientationReading): WallPose {
  const quaternion = deviceQuaternion(reading);
  return {
    v: 1,
    qConfirm: [quaternion.x, quaternion.y, quaternion.z, quaternion.w],
  };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function matchesPlane(pose: WallPose, reading: OrientationReading): boolean {
  const stored = wallNormal({
    x: pose.qConfirm[0],
    y: pose.qConfirm[1],
    z: pose.qConfirm[2],
    w: pose.qConfirm[3],
  });
  const live = wallNormal(deviceQuaternion(reading));
  return dot(stored, live) > 0.999;
}
