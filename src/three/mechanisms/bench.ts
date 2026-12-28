import * as THREE from "three";
import { BALL_MM, pinch, rimSpeed, squeeze } from "@/lib/physics";
import { lin, Mechanism, mix, seg, type XYZ } from "../parts";
import { GIVE, type Wheel } from "@/lib/bench";

/*
 * Shooters on a test bench: one lane, one or two wheels, POLLEN or NECTAR. One unit is 100 mm.
 *
 * Everything is one slow motion of an ideal shot. While a ball is held it rolls without slip on both surfaces, so
 * wheels and ball turn exactly as far as the ball has travelled. After release it keeps the speed and the spin it had.
 * A ball that would have to give way by more than GIVE allows does not pass: it stays wedged where the gap closes on it.
 */
const R = 0.48;
/** Moments of the shot: the gate opens, the wheel takes hold, the ball is free. */
const OPEN = 0.6, HOLD = 0.68, FREE = 0.8;
const mm = (v: number) => v / 100;

/** Distance the ball would have rolled by moment p, for a pass of length `pass`. The wheels speed up from 0.4 to 0.6. */
const rolled = (p: number, pass: number) => {
  const v = pass / (FREE - HOLD);
  return p < 0.4 ? 0 : p < 0.6 ? (v * (p - 0.4) ** 2) / 0.4 : v * (p - 0.5);
};

abstract class Bench extends Mechanism {
  protected balls = { pollen: this.kit.ball("pollen"), nectar: this.kit.ball("nectarRed") };
  protected touch = [this.dot(), this.dot()];
  view = { camera: [2.2, 3.1, 8.8] as XYZ, target: [0, 1.45, 0] as XYZ };

  constructor() {
    super();
    for (const b of Object.values(this.balls)) {
      // The squash is along the line between the two surfaces, the spin is underneath it.
      const hold = new THREE.Group();
      hold.add(b);
      this.root.add(hold);
    }
    this.root.add(...this.touch);
  }

  private dot() {
    const d = this.kit.mesh(new THREE.SphereGeometry(0.035, 16, 12), this.kit.m.touch);
    d.renderOrder = 2;
    return d;
  }

  protected get size() {
    return this.tune.ball ? ("nectar" as const) : ("pollen" as const);
  }
  protected get r() {
    return mm(BALL_MM[this.size] / 2);
  }

  /** Puts the chosen ball down. `line` is the direction between the surfaces, `flat` what it loses across that line. */
  protected place(x: number, y: number, spin: number, line = 0, flat = 0) {
    for (const [k, b] of Object.entries(this.balls)) b.parent!.visible = k === this.size;
    const ball = this.balls[this.size], hold = ball.parent!;
    hold.position.set(x, y, 0);
    hold.rotation.z = line;
    hold.scale.set(1 - flat / (2 * this.r), 1, 1);
    ball.rotation.z = spin - line;
    return hold;
  }

  protected marks(a: [number, number] | null, b: [number, number] | null) {
    [a, b].forEach((at, i) => {
      this.touch[i].visible = !!at;
      if (at) this.touch[i].position.set(at[0], at[1], 0);
    });
  }

  protected stand(points: [number, number][], height: number, z = 0.62) {
    const g = new THREE.Group(), k = this.kit;
    for (const s of [-1, 1]) {
      const side = k.plate(points, 0.05, k.m.frame);
      side.position.z = s * z;
      g.add(s > 0 ? this.cover(side) : side);
    }
    const foot = k.box(2.9, 0.07, 2 * z + 0.4, k.m.frame);
    foot.position.set(0, -height + 0.035, 0);
    g.add(foot);
    return g;
  }
}

/** Angles on the wheel, seen from the viewer's side: the ball comes in underneath and leaves up and over. */
const IN = THREE.MathUtils.degToRad(262), OUT = THREE.MathUtils.degToRad(148);
const HUB = 1.62;

/** One wheel against a curved plate. The plate stands still, so the ball rolls along it and leaves spinning backwards. */
class Hooded extends Bench {
  private wheels: { group: THREE.Group; press?: (b: { x: number; y: number; r: number } | null) => void }[];
  private rotor = new THREE.Group();
  private hood = new THREE.Group();
  private lane = new THREE.Group();
  private gate: THREE.Object3D;
  private drawn = 0;
  private sheet: THREE.Mesh[] = [];

  constructor(private kind: Wheel, private gap0: number) {
    super();
    const k = this.kit;
    this.part("frame", this.stand([[-1.35, -1.62], [1.3, -1.62], [1.3, -0.95], [0.5, 0.42], [-0.5, 0.72], [-1.35, 0.5]], HUB), [0, HUB, 0], [0, -0.5, 0], [0.9, -1.1, 0.62]);
    this.wheels = kind === "soft" ? [-0.19, 0.19].map((z) => {
      const w = k.soft(R, 0.26);
      w.group.position.z = z;
      return w;
    }) : [{ group: k.flywheel(R, 0.5) }];
    this.rotor.add(k.bar(1.5, 0.04), ...this.wheels.map((w) => w.group));
    this.part("wheel", this.rotor, [0, HUB, 0], [0, 0, 1.7], [0, 0, 0.36]);
    const motor = k.motor(0.9, 0.185);
    this.part("motor", motor, [0, HUB, -1.1], [0, 0, -0.8], [0, 0, -0.3]);
    this.part("hood", this.hood, [0, HUB, 0], [-1.0, 0.2, 0], [-1.12, 0.12, 0.3]);
    this.part("lane", this.lane, [0, HUB, 0], [0.7, -0.3, 0], [1.5, -1.14, 0.3]);
    this.gate = k.bar(0.7, 0.045, k.m.brass, 20);
    this.root.add(this.gate);
    this.shape(gap0);
  }

  showFeed(enabled: boolean) {
    if (enabled) return;
    for (const b of Object.values(this.balls)) b.parent!.visible = false;
    for (const mark of this.touch) mark.visible = false;
  }

  /** Hood and lane are drawn for the gap in use, as a team would cut them. */
  private shape(gap: number) {
    if (gap === this.drawn) return;
    this.drawn = gap;
    for (const m of this.sheet) {
      m.removeFromParent();
      this.kit.release(m.geometry);
    }
    this.sheet.length = 0;
    const k = this.kit, ro = R + mm(gap);
    const arc = (r: number, a: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r];
    const strip = (r0: number, r1: number, depth: number, z: number, mat: THREE.Material, parent: THREE.Object3D) => {
      const s = new THREE.Shape();
      for (let i = 0; i <= 36; i++) s[i ? "lineTo" : "moveTo"](...arc(r0, mix(IN, OUT, i / 36)));
      for (let i = 36; i >= 0; i--) s.lineTo(...arc(r1, mix(IN, OUT, i / 36)));
      const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
      geo.translate(0, 0, z - depth / 2);
      const m = k.mesh(geo, mat);
      parent.add(m);
      this.sheet.push(m);
    };
    strip(ro, ro + 0.03, 1.0, 0, k.m.clear, this.hood);
    for (const z of [-0.46, 0.46]) strip(ro, ro + 0.12, 0.05, z, k.m.brass, this.hood);
    // The lane runs straight on from where the hood begins.
    const [x, y] = arc(ro, IN), len = 1.9;
    const floor = k.box(len, 0.03, 1.0, k.m.brushed);
    floor.position.set(x + (Math.sin(IN) * -len) / 2, y + (Math.cos(IN) * len) / 2, 0);
    floor.rotation.z = Math.atan2(Math.cos(IN), -Math.sin(IN));
    floor.position.addScaledVector(new THREE.Vector3(Math.cos(IN), Math.sin(IN), 0), 0.015);
    this.lane.add(floor);
    this.sheet.push(floor);
  }

  protected animate(p: number) {
    const gap = this.tune.gap ?? this.gap0, r = this.r, d = BALL_MM[this.size];
    this.shape(gap);
    const give = GIVE[this.kind], need = squeeze(d, gap);
    const wheel = mm(Math.min(need, give.wheel)), flat = mm(Math.max(0, need - give.wheel));
    const stuck = need > give.wheel + give.ball, loose = need === 0;
    const far = R - wheel + r - flat / 2;
    const pass = (IN - OUT) * far, v = pass / (FREE - HOLD);
    const go = rolled(p, pass);
    // The rim is twice as fast as the middle of a ball that rolls along a fixed plate.
    this.rotor.rotation.z = stuck && p > HOLD ? (-2 * rolled(HOLD, pass)) / R : (-2 * go) / R;
    // On the lane the ball rests on the floor: its centre is one radius above, further out than when squeezed.
    const rest = R + mm(gap) - r, back = new THREE.Vector2(-Math.sin(IN), Math.cos(IN)), out = new THREE.Vector2(Math.cos(IN), Math.sin(IN));
    const lane = (s: number): [number, number] => [out.x * rest + back.x * s, HUB + out.y * rest + back.y * s];
    // Where wheel and floor first touch it on both sides.
    const mouth = need > 0 ? Math.sqrt(Math.max(0, (R + r) ** 2 - rest ** 2)) : 0;
    const wait = mouth + 0.42;
    this.gate.visible = true;
    const g = lane(wait - r - 0.06);
    this.gate.position.set(g[0], g[1] + 0.62 * seg(p, OPEN - 0.03, OPEN + 0.02), 0);
    let hold: THREE.Group["parent"] | null = null;
    const press = (x: number, y: number) => {
      const a = -this.rotor.rotation.z, dx = x, dy = y - HUB;
      for (const w of this.wheels) w.press?.({ x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a), r });
    };
    if (p < OPEN) hold = this.at(lane(mix(wait + 0.75, wait, seg(p, 0, 0.18))), -mix(0.75, 0, seg(p, 0, 0.18)) / r);
    else if (p < HOLD || stuck || loose) {
      const s = mix(wait, stuck || loose ? mouth : 0, lin(p, OPEN, HOLD)), [x0, y0] = lane(s);
      // From the first touch on, wheel and ball give way little by little.
      const over = Math.max(0, R + r - Math.hypot(x0, y0 - HUB)), lost = stuck ? 0 : Math.max(0, over - wheel) * (flat ? 1 : 0);
      const x = x0 + (out.x * lost) / 2, y = y0 + (out.y * lost) / 2;
      hold = this.at([x, y], (wait - s) / r, Math.atan2(y - HUB, x), lost);
      press(x, y);
      this.marks(stuck && p >= HOLD ? [x - (x * r) / Math.hypot(x, y - HUB), y - ((y - HUB) * r) / Math.hypot(x, y - HUB)] : null, stuck && p >= HOLD ? [x + out.x * r, y + out.y * r] : null);
    } else {
      const s = v * (p - HOLD), a = IN - Math.min(s, pass) / far, over = Math.max(0, s - pass);
      const x = Math.cos(a) * far + Math.sin(a) * over, y = HUB + Math.sin(a) * far - Math.cos(a) * over;
      const held = over === 0;
      hold = this.at([x, y], wait / r + s / r, a, held ? flat : 0);
      // The tread springs back as the ball leaves it, not before.
      press(x, y);
      this.marks(held ? [Math.cos(a) * (R - wheel), HUB + Math.sin(a) * (R - wheel)] : null, held ? [Math.cos(a) * (R + mm(gap)), HUB + Math.sin(a) * (R + mm(gap))] : null);
      hold!.userData.loose = !held;
    }
    if (p < OPEN) {
      this.wheels.forEach((w) => w.press?.(null));
      this.marks(null, null);
    }
    if (p < HOLD) hold!.userData.loose = false;
    for (const b of Object.values(this.balls)) b.userData.loose = hold!.userData.loose;
  }

  private at([x, y]: [number, number], spin: number, line = 0, flat = 0) {
    return this.place(x, y, spin, line, flat);
  }
}

export class FixedHood extends Hooded {
  private other?: Hooded;
  constructor() {
    super("firm", 66);
  }
  update(p: number, explode: number, cutaway: number, tune: Readonly<Record<string, number>> = {}) {
    const split = tune.paths === 2;
    super.update(p, explode, cutaway, split ? { ...tune, ball: 0, gap: 66 } : tune);
    if (split && !this.other) {
      this.other = new Hooded("firm", 86.32);
      this.root.add(this.other.root);
    }
    if (this.other) this.other.root.visible = split;
    if (!split || !this.other) return;
    this.other.root.position.z = -2.6;
    this.other.update(p, explode, cutaway, { ball: 1 });
    // Only the selected path receives a ball. The other flywheel runs empty.
    this.showFeed(!tune.ball);
    this.other.showFeed(!!tune.ball);
  }
  dispose() {
    this.other?.dispose();
    super.dispose();
  }
}
export class CompliantShooter extends Hooded {
  constructor() {
    super("soft", 66);
  }
}

const TILT = THREE.MathUtils.degToRad(38);

/** Two driven wheels with the ball between them. Equal speeds throw it without spin; a difference makes it spin. */
export class TwinWheel extends Bench {
  private deck = new THREE.Group();
  private low = this.kit.flywheel(R, 0.5);
  private top = this.kit.flywheel(R, 0.5);
  private slide = [new THREE.Group(), new THREE.Group()];
  private rails = [this.kit.box(1.7, 0.03, 0.9, this.kit.m.brushed), this.kit.box(1.7, 0.03, 0.9, this.kit.m.clear)];
  private gate = this.kit.bar(0.7, 0.045, this.kit.m.brass, 20);

  constructor() {
    super();
    const k = this.kit;
    this.view = { camera: [2.3, 3.4, 9.6], target: [0, 1.65, 0] };
    this.part("frame", this.deck, [0, 1.85, 0], [0, 0, 0], [-1.5, -0.55, 0.62]);
    this.deck.rotation.z = TILT;
    const slot: [number, number][] = [[-1.75, -0.62], [0.55, -1.2], [0.85, -0.7], [0.85, 0.7], [0.55, 1.2], [-1.75, 0.62]];
    for (const s of [-1, 1]) {
      const side = k.plate(slot, 0.05, k.m.frame);
      side.position.z = s * 0.62;
      this.deck.add(s > 0 ? this.cover(side) : side);
    }
    const foot = k.box(2.9, 0.07, 1.64, k.m.frame);
    foot.position.y = 0.035;
    this.root.add(foot);
    for (const s of [-1, 1]) {
      const leg = k.plate([[-1.2, 0], [0.3, 0], [0.1, 1.15], [-0.75, 1.15]], 0.05, k.m.frame);
      leg.position.set(0, 0.05, s * 0.68);
      this.root.add(s > 0 ? this.cover(leg) : leg);
    }
    [this.low, this.top].forEach((w, i) => {
      const m = k.motor(0.9, 0.185);
      m.position.z = -1.1;
      this.slide[i].add(w, m, k.bar(1.5, 0.04));
      this.part(i ? "top" : "wheel", this.slide[i], [0, 0, 0], [0, i ? 0.9 : -0.9, 0.5], [0, 0, 0.36], this.deck);
    });
    this.part("lane", this.rails[0], [-1.35, 0, 0], [-0.7, -0.4, 0], [-0.6, 0, 0.4], this.deck);
    this.deck.add(this.rails[1], this.gate);
    // Balls and marks live in the tilted axes too.
    this.deck.add(this.balls.pollen.parent!, this.balls.nectar.parent!, ...this.touch);
  }

  protected animate(p: number) {
    const gap = this.tune.gap ?? 66, r = this.r, d = BALL_MM[this.size], h = mm(gap) / 2;
    const v1 = rimSpeed(this.tune.low ?? 3000, 96), v2 = rimSpeed(this.tune.top ?? 1500, 96);
    const need = squeeze(d, gap), stuck = need > GIVE.firm.ball, loose = need === 0;
    const { speed } = pinch(v1, v2, d);
    this.slide[0].position.y += -(R + h);
    this.slide[1].position.y += R + h;
    this.rails[0].position.y += -r - 0.015;
    this.rails[1].position.set(-1.35, r + 0.03, 0);
    const mouth = need > 0 ? Math.sqrt((R + r) ** 2 - (R + h) ** 2) : 0, wait = mouth + 0.42, pass = 1.3, v = pass / (FREE - HOLD);
    const go = rolled(stuck ? Math.min(p, HOLD) : p, pass);
    this.low.rotation.z = (-go * (v1 / speed)) / R;
    this.top.rotation.z = (go * (v2 / speed)) / R;
    this.gate.position.set(-(wait - r - 0.06), 0.75 * seg(p, OPEN - 0.03, OPEN + 0.02), 0);
    let hold;
    if (p < OPEN) {
      const s = mix(0.45, 0, seg(p, 0, 0.18));
      hold = this.place(-wait - s, 0, s / r);
      this.marks(null, null);
    } else if (p < HOLD || stuck || loose) {
      const s = mix(wait, mouth, lin(p, OPEN, HOLD));
      hold = this.place(-s, 0, -(wait - s) / r);
      const far = R + r, on = stuck && p >= HOLD;
      this.marks(on ? [-s + (s * r) / far, (-(R + h) * r) / far] : null, on ? [-s + (s * r) / far, ((R + h) * r) / far] : null);
    } else {
      // Both wheels have hold of the ball while it is within reach of them; then it is free.
      const s = v * (p - HOLD), x = -mouth + s, held = Math.abs(x) < mouth, room = h + R - Math.sqrt(Math.max(0, R * R - x * x));
      const flat = held ? Math.max(0, 2 * (r - Math.max(room, h))) : 0;
      hold = this.place(x, 0, -(wait - mouth) / r + ((v1 - v2) / speed / (2 * r)) * s, Math.PI / 2, flat);
      this.marks(held ? [x, -r + flat / 2] : null, held ? [x, r - flat / 2] : null);
    }
    const free = p > HOLD && !stuck && !loose && hold!.position.x > mouth;
    for (const b of Object.values(this.balls)) b.userData.loose = b.parent!.userData.loose = free;
  }
}

/** Upper wheel, its swing arm and what moves it. All in the tilted axes of the deck; the lane floor is y = 0. */
const R2 = 0.36, PIVOT = new THREE.Vector2(-1.02, 1.06), ARM = 1.02;
/** Rod of the servo version: horn length, rod length, where it holds the arm, where the servo sits. */
const HORN = 0.34, ROD = 0.66, GRIP = 0.62, SERVO = new THREE.Vector2(-0.62, 1.72);

/** Arm angle at which the upper wheel stands `gap` above the lane floor. */
export const armFor = (gap: number) => Math.asin((gap + R2 - PIVOT.y) / ARM);
const wheelAt = (a: number) => new THREE.Vector2(PIVOT.x + ARM * Math.cos(a), PIVOT.y + ARM * Math.sin(a));
/** Smallest arm angle from `rest` up at which a ball (centre, radius) only reaches `sink` deep into the upper wheel. */
export function lifted(rest: number, ball: THREE.Vector2, r: number, sink: number) {
  const clear = (a: number) => wheelAt(a).distanceTo(ball) >= R2 + r - sink;
  if (clear(rest)) return rest;
  let lo = rest, hi = rest + 0.9;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (clear(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}
/** Turn of the servo horn that keeps the rod at its length. */
export function hornFor(a: number) {
  const at = new THREE.Vector2(PIVOT.x + GRIP * Math.cos(a), PIVOT.y + GRIP * Math.sin(a)), to = at.clone().sub(SERVO), far = to.length();
  const turn = Math.atan2(to.y, to.x) - Math.acos((HORN * HORN + far * far - ROD * ROD) / (2 * HORN * far));
  return { turn, at, end: new THREE.Vector2(SERVO.x + HORN * Math.cos(turn), SERVO.y + HORN * Math.sin(turn)) };
}

/**
 * Two driven wheels, the upper one on a swing arm geared to its own pivot. Either a spring holds the arm against a stop
 * and each ball lifts it as far as it needs, or a servo sets the gap before the ball comes.
 */
class SwingArm extends Bench {
  private deck = new THREE.Group();
  private low = this.kit.flywheel(R, 0.5);
  private top = this.kit.flywheel(R2, 0.5);
  private arm = new THREE.Group();
  private gears = [this.kit.gear(0.28, 28, 0.07), this.kit.gear(0.36, 36, 0.07), this.kit.gear(0.28, 28, 0.07)];
  private rail = this.kit.box(1.75, 0.03, 0.9, this.kit.m.brushed);
  private gate = this.kit.bar(0.7, 0.045, this.kit.m.brass, 20);
  private rod = this.kit.bar(1, 0.03, this.kit.m.brushed, 12);
  private horn = new THREE.Group();
  private coil: THREE.Mesh | null = null;

  constructor(private by: "spring" | "servo") {
    super();
    const k = this.kit;
    this.view = { camera: [2.3, 3.4, 9.6], target: [0, 1.65, 0] };
    this.part("frame", this.deck, [0.1, 1.4, 0], [0, 0, 0], [-1.6, 0.2, 0.62]);
    this.deck.rotation.z = TILT;
    for (const s of [-1, 1]) {
      const side = k.plate([[-1.8, -0.35], [0.1, -0.98], [0.62, -0.62], [0.72, 1.1], [0.15, 1.75], [-0.95, 1.95], [-1.8, 1.2]], 0.05, k.m.frame);
      side.position.z = s * 0.74;
      const leg = k.plate([[-1.2, 0], [0.4, 0], [0.2, 0.95], [-0.8, 0.95]], 0.05, k.m.frame);
      leg.position.set(0, 0.05, s * 0.8);
      this.deck.add(s > 0 ? this.cover(side) : side);
      this.root.add(s > 0 ? this.cover(leg) : leg);
      const bar = k.plate([[-0.12, -0.09], [ARM, -0.09], [ARM + 0.09, 0], [ARM, 0.09], [-0.12, 0.09]], 0.05, k.m.brass);
      bar.position.z = s * 0.54;
      this.arm.add(bar);
    }
    const foot = k.box(2.9, 0.07, 1.9, k.m.frame);
    foot.position.y = 0.035;
    this.root.add(foot);
    const motor = k.motor(0.9, 0.185), wheel = new THREE.Group();
    motor.position.z = -1.12;
    wheel.add(this.low, motor, k.bar(1.5, 0.04));
    this.part("wheel", wheel, [0, -R, 0], [0, -0.8, 0.5], [0, 0, 0.36], this.deck);
    this.top.position.x = ARM;
    // Three gears in a row on the arm carry the drive from the pivot to the wheel, so the arm can swing while they mesh.
    this.gears.forEach((g, i) => {
      g.position.set([0, 0.52, ARM][i], 0, -0.63);
      g.scale.setScalar([0.88, 0.72, 0.88][i]);
      this.arm.add(g);
    });
    const shaft = k.bar(1.35, 0.04);
    shaft.position.x = ARM;
    this.arm.add(this.top, shaft, k.bar(1.5, 0.05, k.m.brushed, 20));
    this.part("arm", this.arm, [PIVOT.x, PIVOT.y, 0], [0, 0.9, 0.3], [ARM, 0, 0.36], this.deck);
    this.part("lane", this.rail, [-1.0, -0.015, 0], [-0.7, -0.5, 0], [-0.7, 0, 0.4], this.deck);
    if (by === "servo") {
      const servo = k.servo(), tip = k.plate([[-0.05, -0.05], [HORN, -0.04], [HORN, 0.04], [-0.05, 0.05]], 0.05, k.m.brass);
      servo.position.set(-0.1, 0, -0.18);
      this.horn.add(tip);
      const holder = new THREE.Group();
      holder.add(servo, this.horn);
      this.part("servo", holder, [SERVO.x, SERVO.y, 0.6], [-0.3, 0.6, 0.4], [0, 0, 0.1], this.deck);
      this.deck.add(this.rod);
    } else {
      this.coil = k.mesh(new THREE.TubeGeometry(new Helix(0.07, 13), 260, 0.014, 8), k.m.brushed);
      const holder = new THREE.Group();
      holder.add(this.coil);
      this.part("spring", holder, [0, 0, 0], [0.2, 0.9, 0.3], [0, 0.5, 0], this.deck);
      const stop = new THREE.Group();
      for (const s of [-1, 1]) {
        const stud = k.bar(0.16, 0.055, k.m.gunmetal, 24);
        stud.position.z = s * 0.6;
        stop.add(stud);
      }
      this.part("stop", stop, [0, 0, 0], [0.3, -0.2, 0.4], [0, 0, 0.6], this.deck);
    }
    this.deck.add(this.gate, this.balls.pollen.parent!, this.balls.nectar.parent!, ...this.touch);
  }

  protected animate(p: number) {
    const r = this.r, d = BALL_MM[this.size], spring = this.by === "spring";
    const press = this.tune.squeeze ?? 5, stuck = press > GIVE.firm.ball, loose = press <= 0;
    // The spring version stops where POLLEN gets its squeeze. The servo version opens or closes for the ball that waits.
    const other = BALL_MM[this.size === "pollen" ? "nectar" : "pollen"] - press;
    const gap = spring ? BALL_MM.pollen - press : mix(other, d - press, seg(p, 0.2, 0.38));
    const rest = armFor(mm(gap)), reach = R2 + r;
    // The ball rolls in along the floor. It meets the upper wheel where their distance equals the two radii.
    const home = wheelAt(rest), mouth = Math.max(0.05, Math.sqrt(Math.max(0, reach ** 2 - (home.y - r) ** 2)) - home.x), wait = mouth + 0.42;
    const pass = 1.0, v = pass / (FREE - HOLD), go = rolled(stuck ? Math.min(p, HOLD) : p, pass);
    this.low.rotation.z = -go / R;
    this.top.rotation.z = go / R2;
    this.gears[2].rotation.z = go / R2;
    this.gears[1].rotation.z = (-go / R2) * (0.28 * 0.88) / (0.36 * 0.72);
    this.gears[0].rotation.z = go / R2;
    let x: number;
    if (p < OPEN) x = -wait - mix(0.4, 0, seg(p, 0, 0.18));
    else if (p < HOLD || stuck || loose) x = -mix(wait, mouth, lin(p, OPEN, HOLD));
    else x = -mouth + v * (p - HOLD);
    const inside = p >= HOLD && !stuck && !loose, sink = mm(press) / 2;
    // The gate rises out of the way before the ball moves.
    this.gate.position.set(-(wait - r - 0.06), r + 0.52 * seg(p, OPEN - 0.03, OPEN + 0.02), 0);
    const from = -wait, before = (Math.min(x, -mouth) - from) / r;
    const a = spring && inside ? lifted(rest, new THREE.Vector2(x, r - sink), r, sink) : rest;
    this.arm.rotation.z = a;
    const w = wheelAt(a), far = Math.hypot(w.x - x, w.y - (r - sink));
    const held = inside && (Math.abs(x) < mouth * 0.5 || far < reach - 1e-4);
    const flat = held ? Math.max(0, Math.min(mm(press), 2 * (reach - far))) : 0;
    const hold = this.place(x, held ? r - flat / 2 : r, -before, held ? Math.PI / 2 : 0, flat);
    const wedge = stuck && p >= HOLD, up = { x: (w.x - x) / far, y: (w.y - r) / far };
    this.marks(held || wedge ? [x, 0] : null, held || wedge ? [x + up.x * r, (held ? r - flat / 2 : r) + up.y * (r - flat / 2)] : null);
    const free = inside && !held && x > 0;
    hold.userData.loose = free;
    for (const b of Object.values(this.balls)) b.userData.loose = b.parent!.userData.loose = free;

    if (this.by === "servo") {
      const { turn, at, end } = hornFor(a);
      this.horn.rotation.z = turn;
      this.rod.position.set((at.x + end.x) / 2, (at.y + end.y) / 2, 0.6);
      this.rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(at.x - end.x, at.y - end.y, 0).normalize());
      this.rod.scale.set(1, 1, at.distanceTo(end));
    } else if (this.coil) {
      const top = new THREE.Vector2(-0.42, 1.78), at = new THREE.Vector2(PIVOT.x + GRIP * Math.cos(a), PIVOT.y + GRIP * Math.sin(a) + 0.09);
      const len = at.distanceTo(top);
      this.coil.position.set(at.x, at.y, 0.54);
      this.coil.rotation.z = Math.atan2(top.y - at.y, top.x - at.x) - Math.PI / 2;
      this.coil.scale.set(1, len, 1);
      const stop = this.parts.find((q) => q.id === "stop")!.node;
      stop.position.x += PIVOT.x + 0.36 * Math.cos(rest) + 0.146 * Math.sin(rest);
      stop.position.y += PIVOT.y + 0.36 * Math.sin(rest) - 0.146 * Math.cos(rest);
    }
  }
}

/** Helix of unit length along y. */
class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(private r: number, private n: number) {
    super();
  }
  getPoint(t: number, out = new THREE.Vector3()) {
    const a = t * this.n * Math.PI * 2;
    return out.set(Math.cos(a) * this.r, t, Math.sin(a) * this.r);
  }
}

export class FloatingWheel extends SwingArm {
  constructor() {
    super("spring");
  }
}
export class AdjustableGap extends SwingArm {
  constructor() {
    super("servo");
  }
}

/** Swing of the arm from rest to the stop. */
const DOWN = THREE.MathUtils.degToRad(-8), UP = THREE.MathUtils.degToRad(63), REACH = 1.75, PIN = new THREE.Vector2(0.55, 1.05);

/** An arm throws every ball lying on it at once. There is no gap, so the size of a ball decides only how it lies. */
export class Catapult extends Mechanism {
  private arm = new THREE.Group();
  private sets = { pollen: [-1.14, -0.38, 0.38, 1.14].map((z) => ({ z, ball: this.kit.ball("pollen") })), nectar: [-0.98, 0, 0.98].map((z) => ({ z, ball: this.kit.ball("nectarRed") })) };
  private bands = [-1, 1].map(() => this.kit.bar(1, 0.035, this.kit.m.cable, 10));
  view = { camera: [5.2, 4.2, 9.4] as XYZ, target: [0, 1.5, 0] as XYZ };

  constructor() {
    super();
    const k = this.kit, frame = new THREE.Group();
    for (const s of [-1, 1]) {
      const side = k.plate([[-1.7, 0], [1.5, 0], [1.5, 0.5], [0.35, 2.5], [-0.05, 2.5], [-0.5, 0.75], [-1.7, 0.6]], 0.06, k.m.frame);
      side.position.z = s * 1.78;
      frame.add(s > 0 ? this.cover(side) : side);
      const stop = k.bar(0.3, 0.07, k.m.gunmetal, 24);
      stop.position.set(PIN.x - Math.cos(UP) * 1.15 + Math.sin(UP) * 0.17, PIN.y + Math.sin(UP) * 1.15 + Math.cos(UP) * 0.17, s * 1.62);
      frame.add(stop);
      const bar = k.plate([[0.18, -0.1], [-REACH - 0.14, -0.1], [-REACH - 0.14, 0.1], [0.18, 0.1]], 0.05, k.m.brass);
      bar.position.z = s * 1.62;
      this.arm.add(bar);
    }
    for (const x of [-1.5, 1.35]) {
      const b = k.bar(3.56, 0.05, k.m.brass, 16);
      b.position.set(x, 0.2, 0);
      frame.add(b);
    }
    this.part("frame", frame, [0, 0, 0], [0, 0, 0], [1.2, 0.4, 1.8]);
    // Two rods carry the balls; a hub joins arm and motors.
    for (const x of [-REACH + 0.52, -REACH]) {
      const rod = k.bar(3.24, 0.035, k.m.brushed, 16);
      rod.position.x = x;
      this.arm.add(rod);
    }
    this.arm.add(k.bar(3.5, 0.06, k.m.brushed, 6));
    this.part("arm", this.arm, [PIN.x, PIN.y, 0], [-0.4, 1.1, 0], [-REACH, 0, 1.4]);
    const motors = new THREE.Group();
    for (const s of [-1, 1]) {
      const m = k.motor(0.9, 0.185);
      m.position.z = s * 2.3;
      if (s > 0) m.rotation.y = Math.PI;
      motors.add(m);
    }
    this.part("motors", motors, [PIN.x, PIN.y, 0], [0, 0.4, 0], [0, 0.1, 2.3]);
    this.part("bands", new THREE.Group().add(...this.bands), [0, 0, 0], [0.7, 0.5, 0], [0.3, 2.1, 1.62]);
    this.root.add(...Object.values(this.sets).flatMap((set) => set.map((b) => b.ball)));
  }

  protected animate(p: number) {
    // One quick throw against the stop, then back down.
    const throwing = Math.min(1, Math.max(0, (p - 0.64) / 0.16)), a = mix(DOWN, UP, throwing ** 2) - (UP - DOWN) * seg(p, 0.9, 1);
    this.arm.rotation.z = -a;
    const dir = new THREE.Vector2(-Math.cos(a), Math.sin(a));
    this.bands.forEach((b, i) => {
      const s = i ? 1 : -1, from = new THREE.Vector2(PIN.x + dir.x * 0.6, PIN.y + dir.y * 0.6), to = new THREE.Vector2(0.15, 2.42), d = to.clone().sub(from);
      b.position.set((from.x + to.x) / 2, (from.y + to.y) / 2, s * 1.7);
      b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(d.x, d.y, 0).normalize());
      b.scale.set(1, 1, d.length());
    });
    const kind = this.tune.ball ? "nectar" : "pollen", r = mm(BALL_MM[kind] / 2);
    // Resting on two rods 52 mm apart: height of the centre above the line of the rods.
    const lie = Math.sqrt((r + 0.035) ** 2 - 0.26 ** 2), mid = REACH - 0.26;
    const held = (q: number) => {
      const b = mix(DOWN, UP, q * q);
      return new THREE.Vector2(PIN.x - Math.cos(b) * mid + Math.sin(b) * lie, PIN.y + Math.sin(b) * mid + Math.cos(b) * lie);
    };
    let at = held(throwing);
    if (p > 0.8) {
      // At the stop the arm is left behind; the balls keep the speed they had, straight on in slow motion.
      const v = held(1).sub(held(0.98)).multiplyScalar(1 / 0.02 / 0.16);
      at = held(1).add(v.multiplyScalar(p - 0.8));
    }
    // They roll down on to the rods while the arm is at rest.
    const drop = 1.1 * (1 - seg(p, 0.02, 0.2));
    for (const [name, set] of Object.entries(this.sets))
      for (const { z, ball } of set) {
        ball.visible = name === kind;
        ball.position.set(at.x, at.y + drop, z);
        ball.rotation.z = p < 0.8 ? -a : -UP;
        ball.userData.loose = p > 0.8 || p < 0.2;
      }
  }
}
