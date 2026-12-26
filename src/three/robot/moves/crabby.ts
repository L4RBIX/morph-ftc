import { deg, seg, type Motion, type RobotSetup } from "./common";

export const setup: RobotSetup = {
  cut: 0.015,
  covers: { nodes: [], cut: 1 },
  pins: { drivetrain: "WheelFR", turret: "Bearing", lift: "Rail3", claw: "Claw", control: "Control" },
  wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
};

/*
 * Crabby. Turret motor sits on the turret axis (the team calls it direct drive). Four moving slide stages; the geometric
 * limit is 263 mm each. How far the team drove them, and whether they rise together, is not documented, so the lift
 * here stops at half of what the rails allow.
 */
export const motion: Motion = {
  balls: [],
  pose(p, h) {
    const grab = seg(p, 0.02, 0.16);
    h.shift("Claw", 0, 0, 0);
    const up = seg(p, 0.16, 0.26) * 0.04 + seg(p, 0.58, 0.8) * 0.46 - seg(p, 0.86, 0.95) * 0.05;
    const travel = 0.263 * 4 * up;
    for (let i = 1; i <= 4; i++) h.raise(`Rail${i}`, (travel * i) / 4);
    h.turn("Drum", (travel / 0.0345) * grab);
    h.turn("Turret", seg(p, 0.4, 0.58) * 95 * deg);
  },
};
