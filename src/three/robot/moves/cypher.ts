import type { Swerve } from "../swerve";
import { TAU, along, arc, deg, lengthOf, lin, run, seg, type Motion, type P2, type P3, type RobotSetup } from "./common";

/**
 * Teeth counted in the CAD: 12 on the motor to 20 by belt, 15 to 24, then 18 to 52 by bevel gears, so the motor turns
 * 7.7 times per wheel turn. The steering servo turns the module 24 to 24. The drive shaft stands on the steering axis, so
 * steering alone turns it too. The bevel gears are on the inner side of every wheel, hence the two signs. The X is in the
 * team's code, on a button of the driver.
 */
const corner = (at: string, s: 1 | -1) =>
  ({
    steer: `Steer${at}`,
    wheel: `Wheel${at}`,
    gears: [[`Idle${at}`, (-s * 52) / 18, 0], [`Jack${at}`, (s * 52 * 24) / (18 * 15), 1], [`Pin${at}`, (s * 52 * 24 * 20) / (18 * 15 * 12), 20 / 12], [`Horn${at}`, 0, 1]],
  }) as const;
export const swerve: Swerve = { modules: [corner("FL", 1), corner("FR", -1), corner("RL", 1), corner("RR", -1)], lock: true };

export const setup: RobotSetup = {
  swerve,
  cut: 0.048,
  covers: { nodes: ["PlateL"], cut: 0.1745 },
  pins: { drivetrain: "WheelFL", intake: "FrontRoller", feed: "BackRoller", turret: "TurretBase", shooter: "Flywheel", lift: "FootHousing", control: "HubL" },
};

/*
 * Cypher, version 2. The order of events is the team's code: in driver control the transfer motor never stops, the ramp
 * behind the last roller decides. Lowered, it leaves the first ball on two rails, 8 mm clear of the roller; raised, it
 * presses the ball against it, and all three go up one after another. The ramp is drawn raised; how far it can lean back,
 * 7.6 degrees, follows from the slot its servo arm runs in. The yellow finger behind the ball has no motor. It has to give
 * way about 30 degrees here, which the CAD leaves room for only while the ramp is up. Belts and gears counted in the CAD: 14
 * to 60, 27 to 29, 38 to 22 at the front roller and 26 to 22 at the back one; 14 to 20 on the flywheel; 60 to 20 on the two
 * rollers of the hood, which therefore run as fast as the flywheel at the surface; a rack around the flywheel for the hood.
 * The hood is drawn at 39.8 degrees from vertical; the code uses 20 to 45. The parking foot stays up: its travel is not in
 * the published material. The ball paths are fitted to the CAD surfaces. Between the last roller and the flywheel the CAD
 * leaves less room than a ball needs at every turret angle, so the way through is the one that shares the squeeze, about
 * 10 mm on either side.
 */
const AIM = 28;
const BACK: P2 = [11.2, 181];
const FLY: P2 = [-127.6, 288.9];
/** Middle of the ball from the field over the name plate. */
const FLOOR: P3[] = [[330, 0, 63.5], [215, 0, 63.5], [206, 0, 68], [200, 0, 70.5], [188, 0, 73.1], [140, 0, 79.5], [104, 0, 84.4], [92, 0, 85.5], [44, 0, 85.5]];
/** On to the rails while the ramp is down, or between ramp and roller while it is up. */
const HOLD: P3[] = [...FLOOR, [8, 0, 85.4], [-4, 0, 86.6], [-16, 0, 89.3], [-28, 0, 93.7], [-40, 0, 98.7], [-52, 0, 102.3], [-64.5, 0, 105.3]];
const FEED: P3[] = [...FLOOR, [20, 0, 84.3], ...arc(BACK, 97.3, -90, -180, 12), [-84.3, 0.8, 190], [-81.5, 2.5, 199], [-77.5, 4.5, 208]];
const HOLD_LENGTH = lengthOf(HOLD);
const FEED_LENGTH = lengthOf(FEED);
/** Way of each waiting ball back from the end of the path: they touch one another. */
const REST = [0, 128.5, 255.7];
/** A point of the launcher, which stands at AIM while the balls go through it. */
const aimed = ([f, , u]: P3): P3 => [-49.8 + (f + 49.8) * Math.cos(AIM * deg), (f + 49.8) * Math.sin(AIM * deg), u];
/** Through the bearing, between flywheel and hood, then off along the end of the hood. */
const shot = (hood: number): P3[] => {
  const [f, , u] = arc(FLY, 98, hood, hood, 1)[0];
  return [
    [-77.5, 4.5, 208], [-72, 6, 217], [-66, 7.3, 226], [-59.5, 8.4, 235], [-52, 9, 244], [-44.5, 9.2, 253], [-38.5, 9.3, 262],
    ...arc(FLY, 98, -10, hood, 6).map(aimed),
    aimed([f - 330 * Math.sin(hood * deg), 0, u + 330 * Math.cos(hood * deg)]),
  ];
};
/** How far the finger gives way for a ball at this height. */
const GIVE = [[112, 0], [118.5, 4.5], [132.3, 12.5], [147.7, 20.5], [164, 26], [181, 29.5], [199, 28], [217, 22], [226, 16.5], [244, 0]] as const;
function give(up: number) {
  const i = GIVE.findIndex(([u]) => u >= up);
  if (i < 1) return 0;
  const [u0, a0] = GIVE[i - 1], [u1, a1] = GIVE[i];
  return a0 + ((a1 - a0) * (up - u0)) / (u1 - u0);
}
/** All three go up at one speed, mm per cycle. Round the roller they need 11 mm more way between them. */
const SPEED = 1800;
const APART = 11;
const HOOD = 39.8;
const grabbed = REST.map((r, i) => 0.65 + (FEED_LENGTH - HOLD_LENGTH + r + APART * i) / SPEED);

export const motion: Motion = {
  balls: ["purple", "green", "purple"],
  pose(p, h, show) {
    const middle = p * TAU * 12;
    h.turn("MiddleShaft", middle);
    h.turn("FrontRoller", (middle * 38) / 22);
    h.turn("BackRoller", (middle * 26) / 22);
    h.turn("SideShaft", (middle * 29) / 27);
    for (const name of ["IntakePinA", "IntakePinB"]) h.turn(name, (middle * 29 * 60) / (27 * 14));

    const up = seg(p, 0.6, 0.64) - seg(p, 0.965, 1);
    h.turn("Ramp", 7.6 * deg * up);
    h.turn("RampArm", 28.7 * deg * up);

    const aim = AIM * deg * (seg(p, 0.41, 0.56) - seg(p, 0.96, 1));
    h.turn("Turret", aim);
    h.turn("TurretGearL", aim);
    h.turn("TurretGearR", aim);
    h.turn("TurretPin", (-aim * 96) / 20);

    const hood = HOOD - 19.8 * seg(p, 0.41, 0.47) + 25 * seg(p, 0.48, 0.55) - 10 * seg(p, 0.56, 0.6) + 4.8 * seg(p, 0.96, 1);
    const lean = (HOOD - hood) * deg;
    h.turn("Hood", lean);
    h.turn("HoodGear", -lean * 6.45);
    const fly = -run(p, 0.42, 0.58, 0.96, 1.2) * TAU * 28;
    h.turn("Flywheel", fly);
    h.turn("FlyPinL", (fly * 20) / 14);
    h.turn("FlyPinR", (fly * 20) / 14);
    h.turn("HoodShaft", 3 * (fly - lean));
    h.turn("SpinLow", -3 * (fly - lean));
    h.turn("SpinHigh", -3 * (fly - lean));

    const pushed = SPEED * run(p, 0.64, 0.66, 1.2, 1.3), apart = APART * seg(p, 0.64, 0.69);
    const off = shot(35);
    let open = 0;
    for (let i = 0; i < 3; i++) {
      const gone = lin(p, grabbed[i], grabbed[i] + 0.1);
      if (gone >= 1) continue;
      let at = along(off, gone);
      if (gone <= 0) {
        const d = (HOLD_LENGTH - REST[i]) * seg(p, i * 0.045, 0.13 + i * 0.05) + pushed - apart * i;
        const [a, b] = [along(HOLD, d / HOLD_LENGTH), along(FEED, d / FEED_LENGTH)];
        at = [a[0] + (b[0] - a[0]) * up, b[1] * up, a[2] + (b[2] - a[2]) * up];
      }
      open = Math.max(open, give(at[2]));
      show(i, ...at, undefined, gone > 0.8 ? 1 - (gone - 0.8) / 0.2 : seg(p, i * 0.045, i * 0.045 + 0.03));
    }
    h.turn("Finger", -open * deg);
  },
};
