import { TAU, along, arc, deg, lengthOf, lin, run, seg, type Motion, type P2, type P3, type RobotSetup } from "./common";

// Counted in the CAD: 24T on every drive motor and 24T on every wheel.
export const setup: RobotSetup = {
  cut: 0.0365,
  whole: ["Flywheel", "TopRoller"],
  covers: { nodes: ["PlateL"], cut: 0.16 },
  pins: { drivetrain: "WheelFL", intake: "Roller", flap: "Flap", feed: "Paddle2", turret: "Turret", shooter: "Flywheel", lift: "SlideL", control: "HubL" },
  wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
  gears: [["PinFL", 0, 1], ["PinFR", 1, 1], ["PinRL", 2, 1], ["PinRR", 3, 1]],
};

/*
 * Ri3D 2026-27, the three-day robot of the team that later built VESPA. The team does not describe its mechanisms, so all
 * of this is read from the CAD. Equal 43T pulleys tie the intake roller and the three paddle shafts together: one speed, one
 * direction. The guides are concentric with those shafts and press a POLLEN by 1 to 4 mm. The gate finger has to swing only
 * 6.5 degrees to clear a ball, and at about 7 it would meet a turret servo. The flywheel runs at 40/50 of its motor. The
 * belt of the upper roller fits two equal pulleys, so it turns here as fast as its motor, with the ball.
 * Not in the CAD, chosen here: the pulley the feed motor drives (taken as another 43T), and the cords from the spools to
 * the arms of the front flap. The flap is a wedge-shaped bar, drawn raised. What the team uses it for is not documented.
 * Here it only shows its travel: back inside the start size and out again.
 */
const RI3D_WHEEL: P2 = [13.4, 281.2];
/** Middle of the ball from the floor, over the front bar and round the paddle shafts, to the gate. */
const RI3D_HOLD: P3[] = [
  [300, 0, 35.5], [129, 0, 35.5], [124.5, 0, 40], [120, 0, 43.4], [115, 0, 46.5], [110, 0, 49.4], [105, 0, 51.2], [100, 0, 52.4],
  ...arc([89.3, 111], 58.5, -84.4, -131.7), ...arc([34.35, 135], 59.5, -95, -179), ...arc([14.3, 191.6], 59.8, -142.5, -163.4, 4),
];
/** Up through the turret ring, round the back of the flywheel, out at 60 degrees. */
const RI3D_SHOT: P3[] = [RI3D_HOLD[RI3D_HOLD.length - 1], ...arc([14.3, 191.6], 59.8, -170, -180, 2), [-45.5, 0, 235], ...arc(RI3D_WHEEL, 73, -142, -210), [70, 0, 525]];
const RI3D_LENGTH = lengthOf(RI3D_HOLD);
/** Distance from the cord spool to the bolt in the arm of the flap, for the arm turned by `a` (positive goes down). */
const cord = (a: number) => Math.hypot(130.1 + 86.9 * Math.cos(a) + 63.4 * Math.sin(a), -54 - 86.9 * Math.sin(a) + 63.4 * Math.cos(a));

export const motion: Motion = {
  balls: ["pollen", "pollen", "pollen", "pollen"],
  pose(p, h, show) {
    const rollers = (run(p, 0, 0.03, 0.27, 0.32) + run(p, 0.62, 0.65, 0.92, 0.95)) * TAU * 14;
    for (const name of ["Roller", "Paddle1", "Paddle2", "Paddle3"]) h.turn(name, rollers);
    h.turn("FeedPulley", (rollers * 43) / 16);
    const fold = -38 * deg * (seg(p, 0.29, 0.39) - seg(p, 0.95, 1));
    h.turn("Flap", fold);
    for (const name of ["SpoolL", "SpoolR"]) h.turn(name, (cord(fold) - cord(0)) / 18);
    h.turn("Gate", 6.5 * deg * (seg(p, 0.61, 0.64) - seg(p, 0.95, 1)));
    // 60T on the servo against the 90T ring. The CAD leaves about 100 degrees each way.
    const aim = 52 * deg * (seg(p, 0.42, 0.56) - seg(p, 0.95, 1));
    h.turn("Turret", aim);
    h.turn("TurretGear", -1.5 * aim);
    h.turn("TurretHorn", -1.5 * aim);
    const motor = run(p, 0.44, 0.6, 0.97, 1.2) * TAU * 30;
    h.turn("FlyPulley", motor);
    h.turn("Flywheel", (motor * 40) / 50);
    h.turn("TopPulley", -motor);
    h.turn("TopRoller", -motor);
    for (let i = 0; i < 4; i++) {
      const gone = lin(p, 0.66 + i * 0.07, 0.76 + i * 0.07);
      if (gone >= 1) continue;
      if (gone > 0) {
        show(i, ...along(RI3D_SHOT, gone), "Turret", gone > 0.82 ? 1 - (gone - 0.82) / 0.18 : 1);
        continue;
      }
      // The rest of the queue moves up as the first one leaves.
      const step = Array.from({ length: i }, (_, k) => seg(p, 0.7 + k * 0.07, 0.75 + k * 0.07)).reduce((a, b) => a + b, 0);
      const enter = seg(p, i * 0.045, 0.13 + i * 0.05);
      show(i, ...along(RI3D_HOLD, ((RI3D_LENGTH - 71 * (i - step)) * enter) / RI3D_LENGTH), undefined, seg(p, i * 0.045, i * 0.045 + 0.03));
    }
  },
};
