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

type P2 = readonly [front: number, up: number];
/** Points of an arc, degrees counted from the front over the top. */
const arc = ([f, u]: P2, r: number, from: number, to: number, n = 8): P3[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [f + r * Math.cos(a), 0, u + r * Math.sin(a)] as const;
  });

/**
 * Four-bar linkage in the side plane, solved from its pin positions (mm, as drawn). For a crank turned by `a` it gives how
 * far link and rocker turn and where the crank pin goes. Angles are positive from the front over the top.
 */
function fourBar(servo: P2, pin: P2, end: P2, pivot: P2) {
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

/*
 * ENEL. The four holding places are the POLLEN the team drew into the CAD. Gear train, module 1.5, counted in the CAD:
 * servo 60T drives 24T; 34T on the same shaft drives the 100T turret ring. Turret = 60/24 x 34/100 = 0.85 x servo.
 */
const ENEL_HOLD: P3[] = [[-72.5, 0, 147], [-11.5, 0, 108], [52.5, 0, 77], [117.5, 0, 47]];
const ENEL_IN: P3[] = [[330, 0, 36], [190, 0, 36], [117.5, 0, 47], [52.5, 0, 77], [-11.5, 0, 108], [-72.5, 0, 147]];
const ENEL_AIM = (52 * Math.PI) / 180;
/** The arms swing free of the robot from 0 to 74 degrees in the CAD. */
const ENEL_ARMS = (71 * Math.PI) / 180;
const enel: Motion = {
  balls: ["pollen", "pollen", "pollen", "pollen"],
  pose(p, h, show) {
    const rollers = run(p, 0, 0.03, 0.26, 0.3) + run(p, 0.62, 0.65, 0.9, 0.94);
    h.turn("Shaft0", rollers * TAU * 14);
    for (const s of ["Shaft1", "Shaft2", "Shaft3", "Shaft4"]) h.turn(s, rollers * TAU * 11);
    h.turn("Deploy", -ENEL_ARMS * (seg(p, 0.28, 0.38) - seg(p, 0.95, 1)));
    const aim = ENEL_AIM * (seg(p, 0.42, 0.56) - seg(p, 0.95, 1));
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
    h.face(((26 * Math.PI) / 180) * (seg(p, 0.42, 0.56) - seg(p, 0.95, 1)));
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

/*
 * Overturn. The code says the shooter looks backwards (shooterYawDegrees = 180), and the CAD agrees: balls climb an S, pass
 * under the flywheel and leave over the back. Everything below is read from the CAD: 16T motor pulleys on 48T, two equal
 * gears that make the upper wheels turn the other way, a rack on the hood concentric with the flywheel, and the FLOWER arm
 * as a four-bar linkage. The hood is drawn at its lowest and can rise 34 degrees. The shot table in the code asks for up to
 * 0.36 of the servo's range, 15 degrees at the hood if that range is 355 degrees. The flap of the gate is not in the CAD.
 */
const deg = Math.PI / 180;
const overturnArm = fourBar([123.9, 141.1], [153.5, 129.1], [217.2, 61.3], [183, 82]);
const OVERTURN_WHEEL: P2 = [40.2, 327];
/** Middle of the ball from the floor to the gate, held by the guides at the back, then by the bands at the front. */
const OVERTURN_CLIMB: P3[] = [[330, 0, 35.5], [207, 0, 36], [153, 0, 47], ...arc([100.1, 120], 48.5, -90, -212), ...arc([10.2, 198], 60.5, -14, 32)];
/** Past the gate and round the back of the flywheel to the end of the hood. */
const overturnShot = (hood: number): P3[] => {
  const end = -159 + hood, [f, u] = [OVERTURN_WHEEL[0] + 75 * Math.cos(end * deg), OVERTURN_WHEEL[1] + 75 * Math.sin(end * deg)];
  return [OVERTURN_CLIMB[OVERTURN_CLIMB.length - 1], ...arc([10.2, 198], 60.5, 40, 77, 4), ...arc(OVERTURN_WHEEL, 75, -103, end), [f + 230 * Math.sin(end * deg), 0, u - 230 * Math.cos(end * deg)]];
};
const lengthOf = (path: readonly P3[]) => path.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - path[i][0], b[1] - path[i][1], b[2] - path[i][2]), 0);
const OVERTURN_LENGTH = lengthOf(OVERTURN_CLIMB);
const overturn: Motion = {
  balls: ["pollen", "pollen", "pollen", "pollen"],
  pose(p, h, show) {
    // Down on the floor as drawn, folded up for the rest of the cycle.
    const crank = 116 * deg * (seg(p, 0.28, 0.38) - seg(p, 0.95, 1));
    const arm = overturnArm(crank);
    h.turn("Crank", -crank);
    h.turn("Arm", -arm.rocker);
    h.turn("Link", -arm.link);
    h.shift("Link", arm.pin[0], 0, arm.pin[1]);
    h.face(26 * deg * (seg(p, 0.42, 0.56) - seg(p, 0.95, 1)));
    // Full: the intake runs backwards so that a fifth ball cannot enter.
    const rollers = run(p, 0, 0.03, 0.24, 0.27) - 0.6 * run(p, 0.28, 0.3, 0.36, 0.4);
    h.turn("Roller1", rollers * TAU * 14);
    h.turn("Roller2", rollers * TAU * 14);
    const feed = run(p, 0, 0.03, 0.26, 0.3) - 0.35 * run(p, 0.6, 0.61, 0.63, 0.64) + run(p, 0.64, 0.66, 0.92, 0.95);
    h.turn("Feed0", feed * TAU * 12);
    h.turn("Feed1", -feed * TAU * 12);
    h.turn("Feed2", -feed * TAU * 12);
    const hood = 15 * seg(p, 0.42, 0.5) - 8 * seg(p, 0.51, 0.57) - 7 * seg(p, 0.95, 1);
    h.turn("Hood", hood * deg);
    h.turn("HoodGear", ((-hood * deg) * 126.9) / 15);
    h.turn("Flywheel", run(p, 0.44, 0.6, 0.97, 1.2) * TAU * 28);
    const shot = overturnShot(-7);
    for (let i = 0; i < 4; i++) {
      const gone = lin(p, 0.66 + i * 0.07, 0.76 + i * 0.07);
      if (gone >= 1) continue;
      if (gone > 0) {
        show(i, ...along(shot, gone), undefined, gone > 0.8 ? 1 - (gone - 0.8) / 0.2 : 1);
        continue;
      }
      const step = Array.from({ length: i }, (_, k) => seg(p, 0.7 + k * 0.07, 0.75 + k * 0.07)).reduce((a, b) => a + b, 0);
      const place = OVERTURN_LENGTH - 71 * (i - step);
      const enter = seg(p, i * 0.045, 0.13 + i * 0.05);
      show(i, ...along(OVERTURN_CLIMB, (place * enter) / OVERTURN_LENGTH), undefined, seg(p, i * 0.045, i * 0.045 + 0.03));
    }
  },
};

/*
 * VESPA. Which way each shaft turns follows from the belts and gears in the CAD: one motor turns the intake roller and the
 * paddle wheel one way and, through a pair of gears, the lower wheels the other way. A second motor does the same for the
 * wheels around the ball path. The rails are 74 mm apart and concentric with the paddle wheel. The intake plates hang on
 * bearings around the drive shaft, so the roller is lifted here just as far as a ball under it needs. What becomes of
 * NECTAR at the top is not documented, so it stops where the front flap holds it. Flap and gate stay as drawn.
 */
const VESPA_PADDLE: P2 = [97.7, 179.1];
const VESPA_HOLD: P3[] = [[310, 0, 35.5], [174, 0, 35.5], ...arc([79, 35], 60, 38, 88, 5), ...arc([18.9, 46.5], 60.5, 94, 136, 5), ...arc([-88.5, 110.3], 55, -46, -188, 14)];
/** Up between the flywheels to the deflector, which leans 18 degrees from vertical, and off it like off a mirror. */
const VESPA_SHOT: P3[] = [VESPA_HOLD[VESPA_HOLD.length - 1], [-134, 0, 146], [-117, 0, 190], [-117, 0, 356], [13, 0, 534]];
const VESPA_NECTAR: P3[] = [[330, 0, 45.7], [174, 0, 45.7], ...arc(VESPA_PADDLE, 74.5, -70, -286, 20)];
const VESPA_LENGTH = lengthOf(VESPA_HOLD);
/** How far the intake has to swing up so that its roller clears a ball, with 6 mm of squeeze. */
function vespaLift(front: number, up: number, r: number) {
  for (let a = 0; a < 30; a += 0.5) {
    const t = (a - 16.85) * deg;
    if (Math.hypot(97.9 + 80 * Math.cos(t) - front, 119 + 80 * Math.sin(t) - up) >= r + 19) return a * deg;
  }
  return 30 * deg;
}
const vespa: Motion = {
  balls: ["pollen", "nectar", "pollen", "pollen"],
  pose(p, h, show) {
    const pull = run(p, 0, 0.03, 0.35, 0.39);
    h.turn("Roller", pull * TAU * 12);
    h.turn("BigWheel", pull * TAU * 6);
    h.turn("LowWheel", -pull * TAU * 12);
    h.turn("Gear24", pull * TAU * 24);
    h.turn("Gear48", -pull * TAU * 12);
    const feed = run(p, 0, 0.03, 0.35, 0.39) + run(p, 0.62, 0.65, 0.92, 0.95);
    for (const [name, k] of [["Feed1", -1], ["Feed2", 1], ["Gear36", -1], ["Feed3", 2], ["UpperF", 2], ["UpperR", -2]] as const) h.turn(name, feed * k * TAU * 8);
    const fly = run(p, 0.44, 0.6, 0.97, 1.2) * TAU * 28;
    h.turn("FlyL", -fly);
    h.turn("FlyR", fly);
    // Two equal 84T gears: the servo turns as far as the deflector, the other way round.
    const aim = ENEL_AIM * (seg(p, 0.42, 0.56) - seg(p, 0.95, 1));
    h.turn("Turret", aim);
    h.turn("TurretGear", -aim);
    let lift = 0;
    let row = 0;
    for (let i = 0; i < 4; i++) {
      const enter = seg(p, i * 0.05, 0.16 + i * 0.065);
      const grown = seg(p, i * 0.05, i * 0.05 + 0.03);
      if (this.balls[i] === "nectar") {
        const at = along(VESPA_NECTAR, enter);
        lift = Math.max(lift, vespaLift(at[0], at[2], 45.7));
        show(i, ...at, undefined, grown);
        continue;
      }
      const k = row++;
      const gone = lin(p, 0.66 + k * 0.08, 0.78 + k * 0.08);
      if (gone >= 1) continue;
      if (gone > 0) {
        show(i, ...along(VESPA_SHOT, gone), "Turret", gone > 0.84 ? 1 - (gone - 0.84) / 0.16 : 1);
        continue;
      }
      const step = Array.from({ length: k }, (_, j) => seg(p, 0.7 + j * 0.08, 0.76 + j * 0.08)).reduce((a, b) => a + b, 0);
      const at = along(VESPA_HOLD, ((VESPA_LENGTH - 71 * (k - step)) * enter) / VESPA_LENGTH);
      lift = Math.max(lift, vespaLift(at[0], at[2], 35.5));
      show(i, ...at, undefined, grown);
    }
    h.turn("IntakeArm", -lift);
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

export const MOTIONS: Record<string, Motion> = { "enel-32717": enel, "cicada-matrix-31678": cicada, "crabby-9384": crabby, "overturn-16095": overturn, "vespa-19705": vespa };
