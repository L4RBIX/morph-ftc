import { TAU, along, arc, deg, lengthOf, lin, run, seg, type Motion, type P2, type P3, type RobotSetup } from "./common";

// Belts counted in the CAD: 16T on the motor to 80T, then 20T to 52T on the wheel.
export const setup: RobotSetup = {
  cut: 0.0362,
  covers: { nodes: ["PlateL"], cut: 0.168 },
  pins: { drivetrain: "WheelFL", intake: "Roller", flap: "Flap", sorting: "BigWheel", feed: "UpperR", turret: "Turret", shooter: "FlyL", control: "HubL" },
  wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
  gears: [["JackFL", 0, 2.6], ["JackFR", 1, 2.6], ["JackRL", 2, 2.6], ["JackRR", 3, 2.6], ["PinFL", 0, 13], ["PinFR", 1, 13], ["PinRL", 2, 13], ["PinRR", 3, 13]],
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
export const motion: Motion = {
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
    const aim = 52 * deg * (seg(p, 0.42, 0.56) - seg(p, 0.95, 1));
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
