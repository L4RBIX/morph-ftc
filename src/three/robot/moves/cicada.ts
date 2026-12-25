import { TAU, along, deg, run, seg, type Motion, type P3, type RobotSetup } from "./common";

export const setup: RobotSetup = {
  cut: 0.1,
  covers: { nodes: ["GuardL"], cut: 0.162 },
  whole: ["Flywheel"],
  pins: { drivetrain: "WheelFL", intake: "Roller", feed: "Ramp", shooter: "Flywheel" },
  wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
};

/*
 * Cicada x Matrix. Two DECODE artifacts are drawn in the CAD: one under the roller, one against the launcher wheel.
 * The path between them follows the floor of the ramp part. No belt between launcher motors and wheel is drawn.
 */
export const motion: Motion = {
  balls: ["purple", "green", "purple"],
  pose(p, h, show) {
    h.face(26 * deg * (seg(p, 0.42, 0.56) - seg(p, 0.95, 1)));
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
