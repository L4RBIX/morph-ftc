import type { Swerve } from "../swerve";
import { TAU, along, arc, deg, lin, run, seg, type Motion, type P2, type P3, type RobotSetup } from "./common";

/**
 * Teeth counted in the CAD: 20 to 64 and 20 to 30 by belt, 14 to 28 by bevel gears, so the motor turns 9.6 times per wheel
 * turn. The steering servo turns the module 16 to 16. The drive shaft runs down through the steering axis, so steering
 * alone turns it too. The bevel gears face each other across the middle, hence the two signs.
 */
const corner = (at: string, s: 1 | -1) =>
  ({ steer: `Steer${at}`, wheel: `Wheel${at}`, gears: [[`Jack${at}`, 2 * s, 0], [`Hub${at}`, -3 * s, 1], [`Pin${at}`, -9.6 * s, 3.2], [`Turn${at}`, 0, 1]] }) as const;
export const swerve: Swerve = { modules: [corner("FL", -1), corner("FR", 1), corner("RL", -1), corner("RR", 1)], lock: true };

export const setup: RobotSetup = {
  swerve,
  cut: 0.07,
  covers: { nodes: ["SideL", "LiftL"], cut: 0.158 },
  pins: { drivetrain: "WheelFL", intake: "Roller", sorting: "Spindexer", feed: "Arm", shooter: "Flywheel", lift: "LiftL", control: "HubL" },
};

/*
 * Sideswipe V3. The order of events is the team's TeleOp code: the drum stands still while three balls come in, the intake
 * runs backwards for a moment, then the drum turns clockwise in steps of 120 degrees until the green ball is where the
 * pattern wants it. To load, it backs off 64 degrees; then the ramp comes down while the drum already turns back, which
 * wedges the first ball up to the wheel. To shoot, it turns the same way without stopping. The code gives the servo
 * positions of the ramp, not its angle: 59 degrees is what they come to on a servo with a range of 270 degrees, and at that
 * angle the ramp just clears the blades. The ball paths are fitted to the CAD surfaces. Three places are tighter than a ball
 * and need something soft to give: 15 mm between second roller and motor, 9 mm past a blade, 8 mm at the ramp.
 * Belts and gears counted in the CAD: 20 to 80 and 40 to 120 on the drum, 28 to 18 on the ramp, 25 to 40 on the stopper,
 * 40 to 30 and 20 to 229 on the hood.
 */
const RIDE = 73.5;
const HOLES: P2[] = [[69.2, 3.5], [-35.6, -61.1], [-33.8, 61.7]];
/** Middle of a ball lying on the drum: in the holes it sits lower. */
const lie = (f: number, l: number): P3 => {
  const off = Math.min(...HOLES.map(([hf, hl]) => Math.hypot(f - hf, l - hl)));
  return [f, l, 62.1 + Math.sqrt(63.5 ** 2 - Math.max(0, 45.5 - off) ** 2)];
};
const across = (from: P2, to: P2, n = 8) => Array.from({ length: n }, (_, i) => lie(from[0] + ((to[0] - from[0]) * (i + 1)) / n, from[1] + ((to[1] - from[1]) * (i + 1)) / n));
/** Over the lower roller, over the intake motor, on to the drum. */
const IN: P3[] = [[350, 0, 63.5], [244, 0, 63.5], ...arc([154.05, 25.5], 70, 34, 52, 3), ...arc([122.8, 37.3], 81, 40, 74, 5), [124, 0, 122.5], ...across([118, 0], [RIDE, 0], 5)];
/** First ball to the right at the back, second to the left at the back, third stays in front. */
const WAYS: P3[][] = [
  [...IN, ...across([RIDE, 0], [-36.7, -63.7])],
  [...IN, ...across([RIDE, 0], [25, 43.5], 5), ...across([25, 43.5], [-36.7, 63.7], 6)],
  IN,
];
const SLOT = [-120, 120, 0];
/** Up the lowered ramp: angle of the drum past the loading point, then the middle of the ball, fitted to the CAD. */
const CLIMB: readonly (readonly [number, number, number, number])[] = [
  [-44, 52.8, -51.3, 110.9], [-36, 59.3, -44.4, 111.9], [-28, 64.7, -41.8, 115.7], [-20, 69.8, -39.3, 118.1], [-12, 75.6, -35.7, 121.9],
  [-9, 76.3, -33.8, 131], [-6, 76.2, -31, 143], [-3, 76.8, -28.6, 149], [0, 77.1, -27.2, 152.5], [8, 78.8, -22.6, 160.7], [16, 78.9, -15, 173.2],
];
const GRAB = 16;
/** A ball in the drum when its slot stands `a` degrees past the front. */
function ride(a: number, ramp: boolean): P3 {
  const t = (((a % 360) + 540) % 360) - 180;
  if (!ramp || t < CLIMB[0][0] || t > GRAB) return [RIDE * Math.cos(t * deg), RIDE * Math.sin(t * deg), 110.9];
  const i = Math.max(1, CLIMB.findIndex((c) => c[0] >= t)), [a0, ...p0] = CLIMB[i - 1], [a1, ...p1] = CLIMB[i], k = (t - a0) / (a1 - a0);
  return [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k, p0[2] + (p1[2] - p0[2]) * k];
}
/** Round the back of the flywheel, squeezed 8 mm against the hood, and off at a right angle to its end. */
const FLY: P2 = [163.85, 224.6];
function shot(hood: number): P3[] {
  const end = 28.4 + hood, [f, u] = [FLY[0] - 95.6 * Math.cos(end * deg), FLY[1] + 95.6 * Math.sin(end * deg)];
  return [[78.9, -15, 173.2], [77.8, -9, 185.5], [75.7, -5.6, 195.4], [73, -4, 203.4], [71, -2, 210.8], ...arc(FLY, 95.6, 185, 180 - end, 8), [f + 330 * Math.sin(end * deg), 0, u + 330 * Math.cos(end * deg)]];
}
/** Order out: green, then the two purple ones in the order the drum brings them. */
const TURN = 1 / run(1, 0.8, 0.83, 0.93, 0.955);
const release = [2, 0, 1].map((k) => {
  const want = (GRAB + 120 * k) / 480;
  let p = 0.8;
  while (run(p, 0.8, 0.83, 0.93, 0.955) * TURN < want) p += 0.0005;
  return p;
});

export const motion: Motion = {
  balls: ["purple", "green", "purple"],
  pose(p, h, show) {
    const pull = run(p, 0, 0.03, 0.2, 0.22) - 0.6 * run(p, 0.225, 0.235, 0.255, 0.265);
    const rollers = pull * TAU * 14;
    h.turn("Roller", rollers);
    h.turn("Roller2", (rollers * 9) / 7);
    h.turn("IntakeShaft", rollers * 2);
    h.turn("IntakePin", rollers * 4);
    h.turn("LowRoller", -rollers * 4);

    const drum = -120 * seg(p, 0.29, 0.385) - 64 * (seg(p, 0.6, 0.645) - seg(p, 0.65, 0.775)) + 480 * run(p, 0.8, 0.83, 0.93, 0.955) * TURN;
    h.turn("Spindexer", drum * deg);
    h.turn("SpinPinion", drum * 3 * deg);
    h.turn("SpinPin", drum * 12 * deg);

    const ramp = 59 * deg * (seg(p, 0.65, 0.7) - seg(p, 0.96, 1));
    h.turn("Arm", ramp);
    h.turn("ArmPin", (ramp * 18) / 28);
    h.turn("Stopper", (ramp * 25) / 40);

    h.face(24 * deg * (seg(p, 0.42, 0.56) - seg(p, 0.96, 1)));
    const lift = 12 * (seg(p, 0.42, 0.54) - seg(p, 0.96, 1));
    h.turn("Hood", lift * deg);
    h.turn("HoodShaft", (-lift * deg * 229) / 20);
    h.turn("HoodPin", (lift * deg * 229 * 30) / (20 * 40));
    const fly = run(p, 0.44, 0.6, 0.97, 1.2) * TAU * 28;
    h.turn("Flywheel", fly);
    h.turn("FlyPins", fly);

    const out = shot(12);
    for (let i = 0; i < 3; i++) {
      const gone = lin(p, release[i], release[i] + 0.05);
      if (gone >= 1) continue;
      if (gone > 0) {
        show(i, ...along(out, gone), undefined, gone > 0.8 ? 1 - (gone - 0.8) / 0.2 : 1);
        continue;
      }
      const enter = lin(p, i * 0.05, 0.095 + i * 0.05);
      if (enter < 1) show(i, ...along(WAYS[i], enter), undefined, seg(p, i * 0.05, i * 0.05 + 0.02));
      else show(i, ...ride(SLOT[i] + drum, p > 0.68));
    }
  },
};
