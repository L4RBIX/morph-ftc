import { TAU, along, arc, deg, lengthOf, lin, run, seg, type Motion, type P2, type P3, type RobotSetup } from "./common";

export const setup: RobotSetup = {
  cut: 0.05,
  covers: { nodes: ["PlateL"], cut: 0.156 },
  pins: { drivetrain: "WheelFL", intake: "Roller1", feed: "Feed1", shooter: "Flywheel", control: "HubL" },
  wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
};

/*
 * DINO-BUZZ. Everything up to the flywheel is read from the CAD: two rollers with flaps over the floor, a ramp, a plate that
 * bends the path upwards, and two pairs of 48 mm wheels 63 mm apart, 8 mm less than a POLLEN. The CAD has no hood, so where
 * the ball leaves the flywheel is our assumption. The order of events is ours too: the team has published no code.
 */
const WHEEL: P2 = [70.1, 249.4];
/** Middle of the ball from the floor to the gap between the feed wheels. */
const CLIMB: P3[] = [[330, 0, 35.5], [195, 0, 36], [118, 0, 45], [82, 0, 51], [50, 0, 60], [39, 0, 67], [24, 0, 88], [15, 0, 105], [12, 0, 124], [13.5, 0, 140]];
const SHOT: P3[] = [CLIMB[CLIMB.length - 1], [13.5, 0, 178.5], [12, 0, 207], ...arc(WHEEL, 70, 214, 140), [16.5 + 150, 0, 294.4 + 179]];
const LENGTH = lengthOf(CLIMB);
export const motion: Motion = {
  balls: ["pollen", "pollen", "pollen"],
  pose(p, h, show) {
    h.face(24 * deg * (seg(p, 0.42, 0.56) - seg(p, 0.95, 1)));
    const collect = run(p, 0, 0.03, 0.26, 0.3);
    h.turn("Roller1", collect * TAU * 14);
    h.turn("Roller2", (collect + run(p, 0.64, 0.66, 0.9, 0.95)) * TAU * 14);
    // The feed wheels stand still while balls wait below them.
    const feed = run(p, 0.64, 0.66, 0.92, 0.95) * TAU * 12;
    h.turn("Feed0", feed);
    h.turn("Feed1", feed);
    h.turn("Feed2", -feed);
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
