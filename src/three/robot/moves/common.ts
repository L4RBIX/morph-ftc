import type { Family } from "@/content/types";
import type { Gears, Wheels } from "../drive";
import type { Hands } from "../Rig";
import type { Swerve } from "../swerve";

/**
 * How each robot moves. Axes, pivots, gear ratios and ball positions are read from the team's CAD; the order of events
 * comes from the team's own description where there is one. Timing is illustrative: every robot is spread over the same
 * five stages so two of them can be compared. No duration here is a measured cycle time.
 *
 * Stages: 0.0 collect, 0.2 hold, 0.4 aim, 0.6 feed, 0.8 launch (or place).
 */
export type BallKind = "pollen" | "nectar" | "purple" | "green";
/** Shows ball i at a point of the resting robot (mm: front, left, up), carried along by a mechanism if one is named. */
export type Show = (i: number, front: number, left: number, up: number, inside?: string, size?: number) => void;
export type Motion = { balls: BallKind[]; pose: (p: number, h: Hands, show: Show) => void };
export type P3 = readonly [number, number, number];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Eased share of the way from a to b. */
export const seg = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lin = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
/** Travel of something that starts at a, is at full speed at b, begins to slow at c and stands still at d. */
export const run = (p: number, a: number, b: number, c: number, d: number) => {
  const up = Math.max(0, Math.min(p, b) - a);
  const flat = Math.max(0, Math.min(p, c) - b);
  const down = Math.max(0, Math.min(p, d) - c);
  return (up * up) / (2 * (b - a) || 1) + flat + (down - (down * down) / (2 * (d - c) || 1));
};
export const TAU = Math.PI * 2;
export const deg = Math.PI / 180;

export type P2 = readonly [front: number, up: number];
/** Points of an arc, degrees counted from the front over the top. */
export const arc = ([f, u]: P2, r: number, from: number, to: number, n = 8): P3[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [f + r * Math.cos(a), 0, u + r * Math.sin(a)] as const;
  });

/**
 * Four-bar linkage in the side plane, solved from its pin positions (mm, as drawn). For a crank turned by `a` it gives how
 * far link and rocker turn and where the crank pin goes. Angles are positive from the front over the top.
 */
export function fourBar(servo: P2, pin: P2, end: P2, pivot: P2) {
  const sub = (p: P2, q: P2): P2 => [p[0] - q[0], p[1] - q[1]];
  const cross = (p: P2, q: P2) => p[0] * q[1] - p[1] * q[0];
  const angle = (p: P2) => Math.atan2(p[1], p[0]);
  const near = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  const crank = Math.hypot(...sub(pin, servo)), link = Math.hypot(...sub(end, pin)), rocker = Math.hypot(...sub(end, pivot));
  const side = Math.sign(cross(sub(end, pin), sub(pivot, pin)));
  return (a: number) => {
    const t = angle(sub(pin, servo)) + a;
    const at: P2 = [servo[0] + crank * Math.cos(t), servo[1] + crank * Math.sin(t)];
    const v = sub(pivot, at), d = Math.hypot(...v);
    const x = (d * d + link * link - rocker * rocker) / (2 * d), y = -side * Math.sqrt(Math.max(0, link * link - x * x));
    const to: P2 = [at[0] + (x * v[0] - y * v[1]) / d, at[1] + (x * v[1] + y * v[0]) / d];
    return { link: near(angle(sub(to, at)) - angle(sub(end, pin))), rocker: near(angle(sub(to, pivot)) - angle(sub(end, pivot))), pin: sub(at, pin) };
  };
}

/** Point at share t of a polyline, by length. */
export function along(path: readonly P3[], t: number): P3 {
  const len = path.slice(1).map((b, i) => Math.hypot(b[0] - path[i][0], b[1] - path[i][1], b[2] - path[i][2]));
  let d = clamp(t) * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (d <= len[i] || i === len.length - 1) {
      const k = len[i] ? d / len[i] : 0;
      const [a, b] = [path[i], path[i + 1]];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    }
    d -= len[i];
  }
  return path[path.length - 1];
}

/** Length of a polyline. */
export const lengthOf = (path: readonly P3[]) => path.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - path[i][0], b[1] - path[i][1], b[2] - path[i][2]), 0);

/** What the 3D layer needs to know about each robot. Words live in src/content/robots. */
export type RobotSetup = {
  /** Where the five stages of a mechanism family fall in this robot's cycle, if the usual FAMILY_SPAN does not suit it. */
  span?: Partial<Record<Exclude<Family, "drivetrain">, readonly number[]>>;
  /** Where the section plane stops, metres to the left of the middle. */
  cut: number;
  /** Left uncut by the section plane, as drawings do with wheels and shafts. */
  whole?: readonly string[];
  /** When the drivetrain is on show: what covers the left wheels, and the plane that clears it away. */
  covers: { nodes: readonly string[]; cut: number };
  /** Node each group's number is pinned to. */
  pins: Record<string, string>;
  /** Wheels: front left, front right, rear left, rear right. Mecanum, unless `tank` says that they cannot slide. */
  wheels?: Wheels;
  tank?: boolean;
  /** Shafts that turn with a wheel: node, wheel index, turns per wheel turn. */
  gears?: Gears;
  /** Modules of a robot whose wheels steer; it has no `wheels` and `gears`. */
  swerve?: Swerve;
};
