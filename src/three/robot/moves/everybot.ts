import { TAU, along, arc, deg, lin, run, seg, type Motion, type P2, type P3, type RobotSetup } from "./common";

// No `gears`: every wheel sits on the shaft of its own motor.
export const setup: RobotSetup = {
  cut: 0.036,
  // The four balls lie side by side on its rods, so the section leaves the catapult in one piece.
  whole: ["Catapult"],
  covers: { nodes: [], cut: 1 },
  pins: { drivetrain: "WheelFL", intake: "RollerMid", arm: "FlowerArm", sorting: "Sorter", feed: "Hopper", shooter: "Catapult", control: "Hubs" },
  wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
  // The first POLLEN stands at the gap at 0.12 and is through at 0.13, the last one at 0.23. The NECTAR leaves after 0.3.
  span: { sorting: [0.03, 0.1, 0.122, 0.15, 0.24, 0.39] },
};

/*
 * Everybot. One motor turns five rollers through chain. Counted in the CAD: 12 teeth on the motor and on the three lower
 * rollers, 24 on the two rollers of the tower, so the tower runs at half speed. All five turn the same way.
 * Between the lip behind the second roller and the bar above it the CAD leaves 75.6 mm. A POLLEN, 71 mm, falls back
 * through it into the hopper. A NECTAR, 91 mm, stays with the rollers and climbs out at the top.
 * The catapult rests with its two rods on the floor of the hopper and swings 71 degrees until the arm meets the frame. The
 * line of its rubber bands crosses the pivot 11 degrees above rest: below that the bands hold the arm down, above it they
 * throw. 32 teeth drive 32, so a motor turns as far as the arm. The published program gives the motors 0.25 s up and
 * 0.30 s down, then no power.
 * Rubber bands are not drawn in the CAD: here a ball pushes about 19 mm into the line where they run. Chosen here, because
 * nothing published shows it: how a POLLEN rolls over the bar of the FLOWER arm, that a NECTAR pushes the lid open by
 * itself, the order of the balls and the places they take in the hopper. The program asks the arm for 105 degrees, the CAD
 * lets it turn 90 before it touches its servo mount, so it stops at 90.
 */
const BAR: P2 = [304.5, 21.9], LOW: P2 = [179.1, 103.2], MID: P2 = [179.1, 204.8], CATAPULT: P2 = [38.1, 346.5], LID: P2 = [78.9, 527.5];
const THROW = 71, DEAD = 11;
/** Out of the FLOWER over the bar, round two rollers, back over the lip, down the chute and onto the rods. */
const POLLEN: P3[] = [
  [364, 0, 35.6], ...arc(BAR, 42.2, 19, 161), [156, 0, 35.6], ...arc(LOW, 65.4, -122, -210), ...arc([91, 154], 36, -30, 30, 4), ...arc(MID, 65.4, -150, -162, 2),
  ...arc([87, 207], 36, -32, 0, 4), ...arc([86.7, 212.3], 36, 6, 100), ...arc([-57.5, 186.6], 36, 100, 112, 2), [-80, 0, 214.8], [-88, 0, 207.9], [-97, 0, 201.4], [-107.9, 0, 189.5],
];
/** Round the same rollers, up behind the tower and over the last one, off to the front. */
const NECTAR: P3[] = [
  [372, 0, 45.8], [161, 0, 45.8], [153, 0, 52.4], ...arc(LOW, 55.6, -125, -210), ...arc([91, 154], 46, -28, 28, 4), [130.5, 0, 188], [131.9, 0, 205], [130.6, 0, 220], [127.6, 0, 235],
  [123, 0, 254], [119.2, 0, 274], [117.5, 0, 288], [115.4, 0, 300], [115.2, 0, 316], [117.5, 0, 350], [121, 0, 380], [125.5, 0, 400], [125.8, 0, 412], [122.6, 0, 432], [124.6, 0, 460],
  [126.4, 0, 480], [129.4, 0, 494], [128.8, 0, 507], [129.6, 0, 520], [130.8, 0, 529], [134, 0, 544], [140.5, 0, 561], [153, 0, 576.6], [171, 0, 588.7], [193.7, 0, 593.7], [217, 0, 590],
  [238.5, 0, 578.7], [258, 0, 563], [277, 0, 543], [293, 0, 522], [307, 0, 500],
];
const REST = POLLEN[POLLEN.length - 1];
/** Where each POLLEN comes to lie across the hopper, mm to the left. */
const PLACES = [-106.8, 106.8, -35.6, 35.6];
/** How far a NECTAR at this point holds the lid open. Its underside is 130.4 mm long, 4.8 mm below the hinge, 20 degrees up. */
const lid = (front: number, up: number) => {
  const x = front - LID[0], y = up - LID[1], d = Math.hypot(x, y), r = 45.7, face = r + 4.8, tip = Math.hypot(130.4, 4.8);
  if (d >= tip + r) return 0;
  const across = d <= face ? 90 : Math.sqrt(d * d - face * face) <= 130.4 ? Math.asin(face / d) / deg : Math.acos((tip * tip + d * d - r * r) / (2 * tip * d)) / deg + 2.1;
  return Math.max(0, Math.atan2(y, x) / deg + across - 20);
};

export const motion: Motion = {
  balls: ["pollen", "pollen", "pollen", "pollen", "nectar"],
  pose(p, h, show) {
    h.turn("FlowerArm", 90 * deg * (seg(p, 0, 0.045) - seg(p, 0.175, 0.235)));
    const rollers = run(p, 0, 0.03, 0.38, 0.41) * TAU * 14;
    for (const name of ["Pinion", "RollerLow", "RollerMid", "RollerHigh"]) h.turn(name, rollers);
    for (const name of ["RollerHood", "RollerTop"]) h.turn(name, rollers / 2);
    h.face(26 * deg * (seg(p, 0.42, 0.56) - seg(p, 0.94, 1)));
    // Up to the dead point the motors work against the bands; shown slowly, as a stage of its own. Past it the bands pull
    // as well. The arm stops against the frame, the balls fly on, and the motors pull it back down.
    const up = lin(p, 0.82, 0.86);
    const arm = DEAD * seg(p, 0.64, 0.77) + (THROW - DEAD) * up * up - THROW * seg(p, 0.905, 0.98);
    for (const name of ["Catapult", "CatPinL", "CatPinR"]) h.turn(name, arm * deg);
    const flight = lin(p, 0.86, 0.895);
    for (let i = 0; i < 4 && flight < 1; i++) {
      const start = 0.045 + i * 0.032, way = lin(p, start, start + 0.135);
      // Down the middle of the chute, then sideways along the rods.
      const [front, , height] = along(POLLEN, way / 0.88);
      if (flight === 0) {
        show(i, front, Math.sign(PLACES[i]) * Math.min(Math.abs(PLACES[i]), 107 * seg(way, 0.55, 1)), height, "Catapult", seg(p, start - 0.025, start));
        continue;
      }
      // Off the rods at right angles to the arm, 66 degrees above level, with as much drop as at 5 m/s.
      const at = Math.atan2(REST[2] - CATAPULT[1], REST[0] - CATAPULT[0]) - THROW * deg, r = Math.hypot(REST[0] - CATAPULT[0], REST[2] - CATAPULT[1]), s = 380 * flight;
      show(i, CATAPULT[0] + r * Math.cos(at) + s * Math.sin(at), PLACES[i], CATAPULT[1] + r * Math.sin(at) - s * Math.cos(at) - (s * s) / 5100, undefined, 1 - lin(flight, 0.8, 1));
    }
    const climb = lin(p, 0.205, 0.39);
    const [front, , height] = along(NECTAR, climb);
    h.turn("Flap", climb > 0 && climb < 1 ? -lid(front, height) * deg : 0);
    if (climb < 1) show(4, front, 0, height, undefined, seg(p, 0.18, 0.205) - lin(climb, 0.95, 1));
  },
};
