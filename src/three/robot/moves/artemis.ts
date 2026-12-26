import { TAU, along, arc, deg, lengthOf, lin, run, seg, type Motion, type P2, type P3, type RobotSetup } from "./common";

// Counted in the CAD: every drive motor hangs on its wheel by a 24T to 24T belt, so the shaft turns as fast as the wheel.
export const setup: RobotSetup = {
  cut: 0.004,
  whole: ["Roller1", "Roller2", "UpperFront", "UpperRear", "Flywheel", "MotorGears", "UpperRoller", "Idler", "HoodPinion"],
  covers: { nodes: ["PlateL", "NumberL"], cut: 0.1769 },
  pins: { drivetrain: "WheelFL", intake: "Roller1", feed: "RailL", turret: "Turret", shooter: "UpperRoller", lift: "LiftL", control: "HubL" },
  wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
  gears: [["MotorFL", 0, 1], ["MotorFR", 1, 1], ["MotorRL", 2, 1], ["MotorRR", 3, 1]],
};

/*
 * ARTEMIS. All of it is read from the CAD: the path of a 127 mm ball over the two red rails, under the rollers and up
 * through the ring of the turret; the hood arm on the flywheel shaft with two pinions on curved racks; the gate, whose plate
 * slides on a pin of the rails. The hood is free from 5 degrees back to 21 degrees forward of where it is drawn. Which shaft
 * drives the four upper feed wheels is not drawn, so they simply keep pace with the ball. The lift stays folded: how far it
 * reaches is not in the file.
 */
const ARTEMIS_WHEEL: P2 = [39, 299];
const ARTEMIS_CLIMB: P3[] = ([
  [322, 63.5], [207, 63.5], [197, 67.7], [187, 73.7], [167, 81.9], [127, 98.1], [107, 102.9], [97, 108.7], [87, 116.5], [67, 127.9], [47, 133.6], [37, 134.7],
  [17, 134.7], [-3, 139.1], [-13, 143.7], [-23, 150.3], [-33, 159.9], [-43, 171.6], [-52, 185], [-50.6, 226],
] as P2[]).map(([f, u]) => [f, 0, u]);
/** Where three balls wait, each resting against the one ahead: millimetres along the climb. */
const ARTEMIS_PLACES = [394, 261.7, 133.7];
/** The hood ends the ball's way round the flywheel 152 degrees from the front as drawn, and sooner when it leans forward. */
const artemisShot = (hood: number): P3[] => {
  const end = 152.4 - hood, [f, u] = [ARTEMIS_WHEEL[0] + 110 * Math.cos(end * deg), ARTEMIS_WHEEL[1] + 110 * Math.sin(end * deg)];
  return [...ARTEMIS_CLIMB, ...arc(ARTEMIS_WHEEL, 110, 216, end, 10), [f + 330 * Math.sin(end * deg), 0, u - 330 * Math.cos(end * deg)]];
};

/**
 * Cable chain: an outer arc on the robot, half a turn, an inner arc on the turret, links pinned every 16 mm. When the turret
 * turns, the half turn follows at R1 / (R1 + R2) of the angle. Gives the heading of links 13 to 25, the ones that can bend.
 */
const [R1, R2] = [154.18, 214.17];
function chain(turret: number) {
  const bend = (-32.97 + (turret * R1) / (R1 + R2)) * deg, r = (R2 - R1) / 2, m = (R1 + R2) / 2;
  const at = (s: number): P2 => {
    if (s < 0) return [R2 * Math.cos(bend - s / R2), R2 * Math.sin(bend - s / R2)];
    if (s < Math.PI * r) return [m * Math.cos(bend) + r * Math.cos(bend - s / r), m * Math.sin(bend) + r * Math.sin(bend - s / r)];
    return [R1 * Math.cos(bend + s / R1 - (Math.PI * r) / R1), R1 * Math.sin(bend + s / R1 - (Math.PI * r) / R1)];
  };
  let from: P2 = [211.09, -36.46], s = -(Math.atan2(from[1], from[0]) - bend) * R2;
  return Array.from({ length: 13 }, () => {
    let [lo, hi] = [s + 14, s + 23];
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2, p = at(mid);
      if (Math.hypot(p[0] - from[0], p[1] - from[1]) < 16) lo = mid;
      else hi = mid;
    }
    const to = at((s = lo)), heading = Math.atan2(to[1] - from[1], to[0] - from[0]);
    from = to;
    return heading;
  });
}
const ARTEMIS_CHAIN = chain(0);

/** Gate arm turned back by `a`: its plate hangs on the arm and slides on a pin of the rails. Gives the turn of the plate. */
function plate(a: number) {
  const lean = (t: number) => Math.atan2(48.5 - 48.17 * Math.sin(t), 10 - 48.17 * Math.cos(t));
  return lean(87.47 * deg + a) - lean(87.47 * deg);
}

export const motion: Motion = {
  balls: ["purple", "green", "purple"],
  pose(p, h, show) {
    // One motor: 12T to 24T belts on both rollers, 16T to 34T from the motor.
    const pull = (run(p, 0, 0.03, 0.35, 0.39) + run(p, 0.62, 0.65, 0.93, 0.96)) * TAU * 12;
    h.turn("Roller1", pull);
    h.turn("Roller2", pull);
    h.turn("IntakeJack", pull * 2);
    h.turn("IntakePulley", pull * 4.25);
    h.turn("UpperFront", pull * 1.5);
    h.turn("UpperRear", pull * 1.5);
    const open = 40 * deg * (seg(p, 0.59, 0.64) - seg(p, 0.95, 0.99));
    h.turn("GateArm", -open);
    h.turn("Gate", open - plate(open));
    h.turn("Press", 2.2 * deg * seg(open, 10 * deg, 33 * deg));
    const aim = 48 * (seg(p, 0.42, 0.56) - seg(p, 0.95, 1));
    h.turn("Turret", aim * deg);
    h.turn("TurretPinion", (-aim * deg * 174) / 16);
    h.turn("TurretPulley", (-aim * deg * 174 * 40) / 16 / 16);
    h.turn("ChainInner", aim * deg);
    chain(aim).forEach((a, i, all) => {
      const bent = a - ARTEMIS_CHAIN[i] - (i ? all[i - 1] - ARTEMIS_CHAIN[i - 1] : 0);
      h.turn(`Link${13 + i}`, Math.atan2(Math.sin(bent), Math.cos(bent)));
    });
    const lean = 16 * seg(p, 0.42, 0.5) - 5 * seg(p, 0.51, 0.57) - 11 * seg(p, 0.95, 1);
    h.turn("Hood", lean * deg);
    h.turn("HoodPinion", (lean * deg * 328) / 32);
    h.turn("HoodServoGear", (((-lean * deg * 328) / 32) * 24) / 40);
    // 40T on the flywheel, 30T on its motors, 20T on the shaft of the copper discs, then a 14T to 12T belt to the upper roller.
    const fly = run(p, 0.44, 0.6, 0.97, 1.2) * TAU * 28, past = fly - lean * deg;
    h.turn("Flywheel", fly);
    h.turn("MotorGears", (-fly * 40) / 30);
    h.turn("Idler", -past * 2);
    h.turn("UpperRoller", (-past * 2 * 14) / 12);
    const shot = artemisShot(11), length = lengthOf(shot);
    for (let i = 0; i < 3; i++) {
      const gone = lin(p, 0.65 + i * 0.09, 0.77 + i * 0.09);
      if (gone >= 1) continue;
      const at = (n: number) => ARTEMIS_PLACES[n];
      let mm = at(i) * seg(p, i * 0.1, 0.16 + i * 0.1);
      for (let k = 0; k < i; k++) mm += (at(i - k - 1) - at(i - k)) * seg(p, 0.68 + k * 0.09, 0.735 + k * 0.09);
      const ball = along(shot, (mm + (length - mm) * gone) / length);
      show(i, ...ball, ball[2] > 205 ? "Turret" : undefined, gone > 0.84 ? 1 - (gone - 0.84) / 0.16 : seg(p, i * 0.1, i * 0.1 + 0.03));
    }
  },
};
