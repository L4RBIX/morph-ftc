import { TAU, along, arc, deg, lengthOf, lin, run, seg, type Motion, type P2, type P3, type RobotSetup } from "./common";

export const setup: RobotSetup = {
  // The channel is 75 mm wide: just inside its wall, just outside the balls.
  cut: 0.0368,
  whole: ["Roller1", "Roller2", "Roller3", "Roller4", "Flywheel"],
  covers: { nodes: ["RailL"], cut: 0.175 },
  pins: { drivetrain: "WheelRL", intake: "Roller1", feed: "Gate", shooter: "Flywheel", control: "Hub" },
  wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
  tank: true,
};

/*
 * Kaboom. Belts join all four rollers to one motor, so they turn together. A flap on a servo closes the channel in front of
 * the flywheel. Balls pass under the flywheel, follow the curved back plate and leave over the back. All of it is read from
 * the CAD. The flap is drawn down; how far it opens is our assumption, chosen so that a POLLEN fits below it.
 */
const WHEEL: P2 = [-79.6, 218];
/** Middle of the ball from the floor to the flap: between the rollers above and the floor plate below. */
const CLIMB: P3[] = [[300, 0, 35.5], [175, 0, 35.5], [160, 0, 37], [110, 0, 63], [90, 0, 90], [72, 0, 116], [40, 0, 129], [-3.5, 0, 131]];
const SHOT: P3[] = [CLIMB[CLIMB.length - 1], [-40, 0, 138], ...arc(WHEEL, 70, -72, -168), [-150 - 62, 0, 203 + 210]];
const LENGTH = lengthOf(CLIMB);
export const motion: Motion = {
  balls: ["pollen", "pollen", "pollen"],
  pose(p, h, show) {
    h.face(24 * deg * (seg(p, 0.42, 0.56) - seg(p, 0.95, 1)));
    const rollers = (run(p, 0, 0.03, 0.26, 0.3) + run(p, 0.64, 0.66, 0.92, 0.95)) * TAU * 11;
    for (const n of ["Roller1", "Roller2", "Roller3", "Roller4"]) h.turn(n, rollers);
    h.turn("Gate", 78 * deg * (seg(p, 0.58, 0.63) - seg(p, 0.95, 0.99)));
    h.turn("Flywheel", run(p, 0.44, 0.6, 0.97, 1.2) * TAU * 28);
    for (let i = 0; i < 3; i++) {
      const gone = lin(p, 0.66 + i * 0.09, 0.77 + i * 0.09);
      if (gone >= 1) continue;
      if (gone > 0) {
        show(i, ...along(SHOT, gone), undefined, gone > 0.8 ? 1 - (gone - 0.8) / 0.2 : 1);
        continue;
      }
      const step = Array.from({ length: i }, (_, k) => seg(p, 0.7 + k * 0.09, 0.75 + k * 0.09)).reduce((a, b) => a + b, 0);
      const place = LENGTH - 72 * (i - step);
      const enter = seg(p, i * 0.05, 0.15 + i * 0.055);
      show(i, ...along(CLIMB, (place * enter) / LENGTH), undefined, seg(p, i * 0.05, i * 0.05 + 0.03));
    }
  },
};
