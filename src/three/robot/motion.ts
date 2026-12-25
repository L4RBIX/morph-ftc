import type { Family } from "@/content/types";
import type { Hands } from "./Rig";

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
type P3 = readonly [number, number, number];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Eased share of the way from a to b. */
export const seg = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lin = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
/** Travel of something that starts at a, is at full speed at b, begins to slow at c and stands still at d. */
export const run = (p: number, a: number, b: number, c: number, d: number) => {
  const up = Math.max(0, Math.min(p, b) - a);
  const flat = Math.max(0, Math.min(p, c) - b);
  const down = Math.max(0, Math.min(p, d) - c);
  return (up * up) / (2 * (b - a) || 1) + flat + (down - (down * down) / (2 * (d - c) || 1));
};
const TAU = Math.PI * 2;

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

/*
 * ENEL. The four holding places are the POLLEN the team drew into the CAD. Gear train, module 1.5, counted in the CAD:
 * servo 60T drives 24T; 34T on the same shaft drives the 100T turret ring. Turret = 60/24 x 34/100 = 0.85 x servo.
 */
const ENEL_HOLD: P3[] = [[-72.5, 0, 147], [-11.5, 0, 108], [52.5, 0, 77], [117.5, 0, 47]];
const ENEL_IN: P3[] = [[330, 0, 36], [190, 0, 36], [117.5, 0, 47], [52.5, 0, 77], [-11.5, 0, 108], [-72.5, 0, 147]];
const ENEL_AIM = (52 * Math.PI) / 180;
const enel: Motion = {
  balls: ["pollen", "pollen", "pollen", "pollen"],
  pose(p, h, show) {
    const rollers = run(p, 0, 0.03, 0.26, 0.3) + run(p, 0.62, 0.65, 0.9, 0.94);
    h.turn("Shaft0", rollers * TAU * 14);
    for (const s of ["Shaft1", "Shaft2", "Shaft3", "Shaft4"]) h.turn(s, rollers * TAU * 11);
    const aim = ENEL_AIM * seg(p, 0.42, 0.56);
    h.turn("Turret", aim);
    // Meshing gears turn against each other: ring against the 34T, 24T against the servo gears.
    h.turn("Shaft8", (-aim * 100) / 34);
    h.turn("Shaft6", (aim * 100 * 24) / (34 * 60));
    h.turn("Shaft7", (aim * 100 * 24) / (34 * 60));
    h.turn("Shaft5", -run(p, 0.5, 0.64, 0.97, 1.2) * TAU * 30);
    for (let i = 0; i < 4; i++) {
      const gone = lin(p, 0.66 + i * 0.07, 0.76 + i * 0.07);
      if (gone >= 1) continue;
      // Rolls in from the floor, ball after ball, up to its place in the queue.
      const enter = seg(p, i * 0.045, 0.13 + i * 0.05);
      if (gone > 0) {
        const up = along([ENEL_HOLD[0], [-78, 0, 186], [-66, 0, 226], [-57, 0, 264], [-56, 0, 330], [-52, 0, 470]], gone);
        show(i, ...up, "Turret", gone > 0.82 ? 1 - (gone - 0.82) / 0.18 : 1);
      } else {
        // The rest of the queue moves up as the first one leaves.
        const step = Array.from({ length: i }, (_, k) => seg(p, 0.7 + k * 0.07, 0.75 + k * 0.07)).reduce((a, b) => a + b, 0);
        const at = i - step;
        const lo = Math.floor(at), f = at - lo, a = ENEL_HOLD[lo], b = ENEL_HOLD[Math.min(3, lo + 1)];
        if (enter < 1) show(i, ...along(ENEL_IN.slice(0, 6 - i), enter), undefined, seg(p, i * 0.045, i * 0.045 + 0.03));
        else show(i, a[0] + (b[0] - a[0]) * f, 0, a[2] + (b[2] - a[2]) * f);
      }
    }
  },
};

/*
 * Cicada x Matrix. Two DECODE artifacts are drawn in the CAD: one under the roller, one against the launcher wheel.
 * The path between them follows the floor of the ramp part. No belt between launcher motors and wheel is drawn.
 */
const cicada: Motion = {
  balls: ["purple", "green", "purple"],
  pose(p, h, show) {
    h.turn("Roller", run(p, 0, 0.03, 0.34, 0.4) * TAU * 9);
    h.turn("Flywheel", run(p, 0.5, 0.64, 0.97, 1.2) * TAU * 26);
    const path = CICADA_PATH;
    for (let i = 0; i < 3; i++) {
      const enter = seg(p, i * 0.08, 0.2 + i * 0.1) * (0.56 - i * 0.18);
      const feed = seg(p, 0.6 + i * 0.1, 0.72 + i * 0.1) * (1 - (0.56 - i * 0.18));
      const t = enter + feed;
      if (t >= 0.999) continue;
      show(i, ...along(path, t), undefined, t > 0.9 ? 1 - (t - 0.9) / 0.1 : seg(p, i * 0.08, i * 0.08 + 0.03));
    }
  },
};
const CICADA_PATH: P3[] = [
  [300, 0, 64], [215, -24, 84], [158, -24, 152], [70, -40, 156], [-40, -62, 160], [-120, -40, 175], [-166, 20, 205], [-168, 80, 262], [-168, 90, 316], [-150, 90, 400], [-70, 90, 500], [60, 90, 560],
];

/*
 * Crabby. Turret motor sits on the turret axis (the team calls it direct drive). Four moving slide stages; the geometric
 * limit is 263 mm each. How far the team drove them, and whether they rise together, is not documented, so the lift
 * here stops at half of what the rails allow.
 */
const crabby: Motion = {
  balls: [],
  pose(p, h) {
    const grab = seg(p, 0.02, 0.16);
    h.shift("Claw", 0, 0, 0);
    const up = seg(p, 0.16, 0.26) * 0.04 + seg(p, 0.58, 0.8) * 0.46 - seg(p, 0.86, 0.95) * 0.05;
    const travel = 0.263 * 4 * up;
    for (let i = 1; i <= 4; i++) h.raise(`Rail${i}`, (travel * i) / 4);
    h.turn("Drum", (travel / 0.0345) * grab);
    h.turn("Turret", seg(p, 0.4, 0.58) * ((95 * Math.PI) / 180));
  },
};

/**
 * Where the five stages of each mechanism family fall in a robot's own cycle, so a real robot can stand next to a
 * concept model. Drivetrains run their own manoeuvre instead, see drive.ts.
 */
export const FAMILY_SPAN: Record<Exclude<Family, "drivetrain">, readonly number[]> = {
  shooter: [0.4, 0.42, 0.55, 0.64, 0.7, 1],
  intake: [0, 0.03, 0.06, 0.1, 0.24, 0.38],
  sorting: [0, 0.06, 0.12, 0.18, 0.28, 0.38],
  feeding: [0, 0.14, 0.34, 0.6, 0.72, 0.92],
};
/** Family progress to robot progress. */
export function spanned(p: number, span: readonly number[] | null) {
  if (!span) return p;
  const i = Math.min(4, Math.floor(p * 5));
  return span[i] + (span[i + 1] - span[i]) * (p * 5 - i);
}

export const MOTIONS: Record<string, Motion> = { "enel-32717": enel, "cicada-matrix-31678": cicada, "crabby-9384": crabby };
