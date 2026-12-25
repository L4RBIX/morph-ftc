import { TAU, along, deg, lin, run, seg, type Motion, type P3, type RobotSetup } from "./common";

export const setup: RobotSetup = {
  cut: 0.045,
  covers: { nodes: ["PlateL", "BadgeL"], cut: 0.162 },
  pins: { drivetrain: "Wheel1", intake: "Shaft0", feed: "Shaft2", turret: "Turret", shooter: "Shaft5", control: "HubL" },
  wheels: ["Wheel1", "Wheel3", "Wheel0", "Wheel2"],
};

/*
 * ENEL. The four holding places are the POLLEN the team drew into the CAD. Gear train, module 1.5, counted in the CAD:
 * servo 60T drives 24T; 34T on the same shaft drives the 100T turret ring. Turret = 60/24 x 34/100 = 0.85 x servo.
 */
const ENEL_HOLD: P3[] = [[-72.5, 0, 147], [-11.5, 0, 108], [52.5, 0, 77], [117.5, 0, 47]];
const ENEL_IN: P3[] = [[330, 0, 36], [190, 0, 36], [117.5, 0, 47], [52.5, 0, 77], [-11.5, 0, 108], [-72.5, 0, 147]];
const ENEL_AIM = 52 * deg;
/** The arms swing free of the robot from 0 to 74 degrees in the CAD. */
const ENEL_ARMS = 71 * deg;
export const motion: Motion = {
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
