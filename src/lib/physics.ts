/**
 * Mechanics used by the lab. SI units unless a name says otherwise.
 * Every function is a textbook relation with ideal assumptions; none is fitted to test data.
 */
export const G = 9.80665;
export const IN = 0.0254;
export const rpmToRad = (rpm: number) => (rpm * 2 * Math.PI) / 60;
export const radToRpm = (w: number) => (w * 60) / (2 * Math.PI);
export const deg = (d: number) => (d * Math.PI) / 180;

/** goBILDA 5203 bare motor at 12 V, manufacturer values. Torque converted from 1.47 kg·cm. */
export const MOTOR_5203 = { freeRpm: 6000, stallNm: 0.1442, stallA: 9.2, freeA: 0.25 };

/** Linear DC motor model behind an ideal gearbox. `load` is output torque in N·m. */
export function gearedMotor(ratio: number, load: number, efficiency = 1, motor = MOTOR_5203) {
  const stall = motor.stallNm * ratio * efficiency;
  const free = motor.freeRpm / ratio;
  const share = Math.min(1, Math.max(0, load / stall));
  const rpm = free * (1 - share);
  return {
    freeRpm: free,
    stallNm: stall,
    rpm,
    current: motor.freeA + (motor.stallA - motor.freeA) * share,
    powerW: load < stall ? load * rpmToRad(rpm) : 0,
    stalled: load >= stall,
  };
}

/** Ball exit speed. A static hood halves surface speed; two equal driven wheels do not. */
export function exitSpeed(rpm: number, wheelRadius: number, type: "hood" | "dual", efficiency: number) {
  return rpmToRad(rpm) * wheelRadius * (type === "hood" ? 0.5 : 1) * efficiency;
}

/** Height at horizontal distance x, no drag and no spin lift. */
export const heightAt = (x: number, v: number, angle: number, h0: number) =>
  h0 + x * Math.tan(angle) - (G * x * x) / (2 * v * v * Math.cos(angle) ** 2);

/** Speed needed to pass through (x, h) above the release point, or null if the angle is too flat. */
export function speedFor(x: number, rise: number, angle: number) {
  const d = x * Math.tan(angle) - rise;
  return d > 0 ? Math.sqrt((G * x * x) / (2 * Math.cos(angle) ** 2 * d)) : null;
}

/** Flight direction at x, radians. Negative means descending. */
export const slopeAt = (x: number, v: number, angle: number) =>
  Math.atan(Math.tan(angle) - (G * x) / (v * v * Math.cos(angle) ** 2));

/** Upward CELL opening from the manual: base 53.5 in, peak 65.6 in above the tiles. */
export const CELL = { bottom: 53.5 * IN, top: 65.6 * IN, tilt: 30 };

/**
 * Mecanum inverse kinematics, 45 degree rollers.
 * vx forward, vy left (m/s), omega counter-clockwise (rad/s). `reach` = half track + half wheelbase.
 */
export function mecanumWheels(vx: number, vy: number, omega: number, reach: number, radius: number) {
  const r = reach * omega;
  return {
    fl: (vx - vy - r) / radius,
    fr: (vx + vy + r) / radius,
    rl: (vx + vy - r) / radius,
    rr: (vx - vy + r) / radius,
  };
}

/** Scale wheel speeds so none exceeds `max`, keeping direction of travel. */
export function desaturate<T extends Record<string, number>>(w: T, max: number): { wheels: T; scale: number } {
  const peak = Math.max(...Object.values(w).map(Math.abs));
  const scale = peak > max ? max / peak : 1;
  return { wheels: Object.fromEntries(Object.entries(w).map(([k, v]) => [k, v * scale])) as T, scale };
}

export type Mass = { m: number; x: number; y: number };

/** Combined centre of mass. */
export function centreOfMass(parts: Mass[]) {
  const m = parts.reduce((s, p) => s + p.m, 0);
  if (!m) return { m: 0, x: 0, y: 0 };
  return { m, x: parts.reduce((s, p) => s + p.m * p.x, 0) / m, y: parts.reduce((s, p) => s + p.m * p.y, 0) / m };
}

/**
 * Static tipping limits for wheels at x = ±base/2.
 * Acceleration (in g) that lifts the unloaded axle: distance to the wheel line over CoM height.
 */
export function tipping(com: { x: number; y: number }, base: number) {
  const front = base / 2 - com.x;
  const rear = base / 2 + com.x;
  return {
    /** Braking hard while driving forward. */
    brakeG: Math.max(0, front / com.y),
    /** Accelerating hard forward. */
    accelG: Math.max(0, rear / com.y),
    frontLoad: Math.min(1, Math.max(0, rear / base)),
  };
}

/** Squeeze of a ball between a roller and a surface `gap` apart, as a share of diameter. */
export const compression = (diameter: number, gap: number) => Math.max(0, (diameter - gap) / diameter);

/** Scoring elements, manual section 9.8, in millimetres. */
export const BALL_MM = { pollen: 71.12, nectar: 91.44 } as const;
export type BallSize = keyof typeof BALL_MM;

/** How far a ball has to give way in a gap, in mm. Zero when it does not touch both sides. */
export const squeeze = (diameterMm: number, gapMm: number) => Math.max(0, diameterMm - gapMm);

/** Speed of a wheel's rim in m/s. */
export const rimSpeed = (rpm: number, diameterMm: number) => rpmToRad(rpm) * (diameterMm / 2000);

/**
 * A ball rolling without slip between two surfaces that move at v1 and v2 (m/s) in the direction of the shot.
 * It leaves at their mean, and spins by their difference over its diameter. A fixed hood is a surface at v2 = 0,
 * so a single flywheel always gives spin; equal wheels give none.
 */
export function pinch(v1: number, v2: number, diameterMm: number) {
  return { speed: (v1 + v2) / 2, spinRpm: radToRpm((v1 - v2) / (diameterMm / 1000)) };
}

/** Same heading written between -180 (left out) and 180 degrees. */
export const wrap180 = (a: number) => {
  const r = (((a + 180) % 360) + 360) % 360 - 180;
  return r === -180 ? 180 : r;
};

/** Shortest way for a turret that may turn for ever: never more than half a turn. */
export const nearestTurn = (from: number, heading: number) => from + wrap180(heading - from);

/**
 * Where a turret with end stops has to go for a heading. Every heading repeats each 360 degrees; it takes the
 * nearest one inside its travel. Null if the heading lies in its blind sector.
 */
export function withinTravel(from: number, heading: number, min: number, max: number): number | null {
  let best: number | null = null;
  for (let k = Math.ceil((min - heading) / 360); heading + k * 360 <= max; k++) {
    const at = heading + k * 360;
    if (best === null || Math.abs(at - from) < Math.abs(best - from)) best = at;
  }
  return best;
}

/** Least time in seconds to turn by an angle from rest to rest: full acceleration, top speed if reached, full braking. */
export function turnTime(degrees: number, topDegPerS: number, accelDegPerS2: number) {
  const a = Math.abs(degrees);
  if (!a) return 0;
  const reach = (topDegPerS * topDegPerS) / accelDegPerS2;
  return a <= reach ? 2 * Math.sqrt(a / accelDegPerS2) : a / topDegPerS + topDegPerS / accelDegPerS2;
}

/** rpm at the pinion, tooth counts and unwrapped output degrees. Continuous axis only. */
export function turretMove(rpm: number, pinion: number, ring: number, encoder: number, target: number, accel: number) {
  if (![rpm, pinion, ring, accel].every((v) => Number.isFinite(v) && v > 0) ||
      !Number.isFinite(encoder) || !Number.isFinite(target)) throw new RangeError("Invalid turret input");
  const ratio = ring / pinion;
  const speed = 6 * rpm / ratio;
  const delta = wrap180(target - encoder);
  return { ratio, speed, delta, end: encoder + delta, seconds: turnTime(delta, speed, accel) };
}

/** Unloaded spacing of parallel shafts, all lengths in mm. */
export function shaftSpacing(gap: number, first: number, second = first) {
  if (![gap, first, second].every(Number.isFinite) || gap < 0 || first <= 0 || second <= 0) {
    throw new RangeError("Expected a non-negative gap and positive roller diameters");
  }
  return gap + (first + second) / 2;
}
