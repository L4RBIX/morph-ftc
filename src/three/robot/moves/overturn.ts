import { TAU, along, arc, deg, fourBar, lengthOf, lin, run, seg, type Motion, type P2, type P3, type RobotSetup } from "./common";

// Belts counted in the CAD: 16T on the motor to 80T, then 30T to 50T on the wheel.
export const setup: RobotSetup = {
  cut: 0.046,
  covers: { nodes: ["PlateL"], cut: 0.18 },
  pins: { drivetrain: "WheelFL", intake: "Roller1", arm: "Arm", feed: "Feed2", shooter: "Flywheel", control: "Camera" },
  wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
  gears: [["JackFL", 0, 5 / 3], ["JackFR", 1, 5 / 3], ["JackRL", 2, 5 / 3], ["JackRR", 3, 5 / 3], ["PinFL", 0, 25 / 3], ["PinFR", 1, 25 / 3], ["PinRL", 2, 25 / 3], ["PinRR", 3, 25 / 3]],
};

/*
 * Overturn. The code says the shooter looks backwards (shooterYawDegrees = 180), and the CAD agrees: balls climb an S, pass
 * under the flywheel and leave over the back. Everything below is read from the CAD: 16T motor pulleys on 48T, two equal
 * gears that make the upper wheels turn the other way, a rack on the hood concentric with the flywheel, and the FLOWER arm
 * as a four-bar linkage. The hood is drawn at its lowest and can rise 34 degrees. The shot table in the code asks for up to
 * 0.36 of the servo's range, 15 degrees at the hood if that range is 355 degrees. The flap of the gate is not in the CAD.
 */
const overturnArm = fourBar([123.9, 141.1], [153.5, 129.1], [217.2, 61.3], [183, 82]);
const OVERTURN_WHEEL: P2 = [40.2, 327];
/** Middle of the ball from the floor to the gate, held by the guides at the back, then by the bands at the front. */
const OVERTURN_CLIMB: P3[] = [[330, 0, 35.5], [207, 0, 36], [153, 0, 47], ...arc([100.1, 120], 48.5, -90, -212), ...arc([10.2, 198], 60.5, -14, 32)];
/** Past the gate and round the back of the flywheel to the end of the hood. */
const overturnShot = (hood: number): P3[] => {
  const end = -159 + hood, [f, u] = [OVERTURN_WHEEL[0] + 75 * Math.cos(end * deg), OVERTURN_WHEEL[1] + 75 * Math.sin(end * deg)];
  return [OVERTURN_CLIMB[OVERTURN_CLIMB.length - 1], ...arc([10.2, 198], 60.5, 40, 77, 4), ...arc(OVERTURN_WHEEL, 75, -103, end), [f + 230 * Math.sin(end * deg), 0, u - 230 * Math.cos(end * deg)]];
};
const OVERTURN_LENGTH = lengthOf(OVERTURN_CLIMB);
export const motion: Motion = {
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
