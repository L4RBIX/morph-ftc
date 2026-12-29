import * as THREE from "three";
import { TUNE } from "@/content/tune";
import { angleAt, facingAt, follow, robotTurn, type Run } from "@/lib/turret";
import { mix, seg, type XYZ } from "../parts";
import { launcher, put, rigid } from "./launcher";
import { chassis, headingTo, pinionDrive, Shooter, spin, TARGET, turretBase } from "./shooters";

/*
 * Three robots turn on the spot by the same amount and keep shooting at the same target. What differs is what has to
 * turn back: the whole robot, a turret with a cable and stops, or nothing. The angles come from lib/turret, which is
 * also what the readout under the model shows.
 */
const RING_Y = 1.326,
  RING_X = 0;
const DEG = THREE.MathUtils.degToRad(1);
const distance = Math.hypot(TARGET.x, TARGET.z);

abstract class Aiming extends Shooter {
  protected l = launcher(this.kit, this.near);
  protected turret = new THREE.Group();
  /** Height at which the small goal is drawn. */
  protected high = TARGET.y;
  /** Moment the ball leaves. It waits if the shooter does not face the target then. */
  protected shoot(p: number, facing: (p: number) => boolean) {
    const ready = facing(0.74) && facing(0.8);
    this.fire(this.ball, this.l.body, ready ? p : Math.min(p, 0.66), 0.6, 0.8, 0.96);
  }
  protected bearing() {
    const angle = this.tune.heading ?? TUNE.heading.start;
    this.target.position.set(distance * Math.cos(angle * DEG), this.high, -distance * Math.sin(angle * DEG));
    this.target.rotation.y = Math.PI / 2 + angle * DEG;
    return angle;
  }
  protected get turns() {
    return this.tune.turns ?? TUNE.turns.start;
  }
}

/** No turret: the robot itself has to point at the target, so it cannot turn for any other reason. */
export class FixedShooter extends Aiming {
  constructor() {
    super();
    const k = this.kit;
    this.part("chassis", chassis(k, [[-0.81, 0, 0.4]]), [0, 0, 0], [0, -0.1, 0], [1.6, 0.6, 1.47], this.base);
    this.part("shooter", this.l.body, [0, 1.056, 0], [0, 1.2, 0], [0.2, 1.2, 0.48], this.base);
    this.parts.push({
      id: "flywheel",
      node: this.l.wheel,
      home: this.l.wheel.position.clone(),
      explode: new THREE.Vector3(0, 0, 1.3),
      anchor: new THREE.Vector3(0, 0, 0.2),
    });
    this.parts.push({
      id: "hood",
      node: this.l.hood,
      home: this.l.hood.position.clone(),
      explode: new THREE.Vector3(-0.7, 0.6, 0),
      anchor: new THREE.Vector3(-0.9, 0.5, 0),
    });
    this.cam = k.camera(3);
    put(this.cam, k.box(0.144, 0.09, 0.26, k.m.brushed), 0, -0.16, 0);
    this.part("camera", this.cam, [1.5, 1.2, 0.85], [0.6, 0.3, 0], [0, 0.1, 0], this.base);
  }
  protected animate(p: number) {
    this.bearing();
    const aim = headingTo(new THREE.Vector3(), this.target.position);
    // It may turn freely first, then has to come round to the target and stand still for the shot.
    this.base.rotation.y = mix(aim - this.turns * 2 * Math.PI, aim, seg(p, 0.05, 0.55));
    this.look(p);
    this.l.wheel.rotation.z = -spin(p);
    this.shoot(p, () => true);
  }
}

/** Turret on a ring gear, driven by a motor that stays on the robot. */
abstract class Ring extends Aiming {
  protected drive = pinionDrive(this.kit);
  private known = "";
  protected run!: Run;
  protected abstract travel(): number | null;

  /** `lift` raises the ring above the deck to make room for what sits under it. */
  constructor(lift = 0) {
    super();
    const k = this.kit, ringY = RING_Y + lift;
    this.part("chassis", chassis(k, [[0, 0, 0.62]]), [0, 0, 0], [0, -0.1, 0], [1.6, 0.6, 1.47], this.base);
    this.part("ring", this.turret, [RING_X, ringY, 0], [0, 0.8, 0], [0.7, 0.05, 0.7], this.base);
    this.turret.add(turretBase(k));
    // A thin section annular bearing supports the gear above the cable/brush tray.
    for (const [radius, bore, y, width] of [
      [0.81, 0.597, 1.031, 0.05],
      [0.697, 0.6, 1.132 + lift / 2, 0.14 + lift],
    ]) {
      put(this.base, k.disc(radius, width, k.m.brushed, bore), 0, y, 0).rotation.x = Math.PI / 2;
    }
    this.part("shooter", this.l.body, [this.l.body.userData.pathRadius, 0.106, 0], [0, 1.0, 0], [0.2, 1.2, 0.48], this.turret);
    this.parts.push({
      id: "flywheel",
      node: this.l.wheel,
      home: this.l.wheel.position.clone(),
      explode: new THREE.Vector3(0, 0, 1.3),
      anchor: new THREE.Vector3(0, 0, 0.2),
    });
    this.part("pinion", this.drive, [-1 - 24 / 84, ringY, 0], [-0.9, 0.3, 0], [0, 0.06, 0], this.base);
    this.cam = k.camera(3);
    put(this.cam, k.box(0.144, 0.2, 0.266, k.m.brushed), 0, -0.206, 0);
    this.part("camera", this.cam, [0.31, 0.35, 0.769], [0.7, 0.2, 0.3], [0, 0.1, 0], this.turret);
  }
  /** Turret against robot in degrees, after moving everything that depends on it. */
  protected turn(p: number) {
    const heading = this.bearing();
    const key = `${this.turns}/${this.travel()}/${heading}`;
    if (key !== this.known) {
      this.run = follow(this.turns, this.travel(), heading);
      this.known = key;
    }
    this.base.rotation.y = robotTurn(p, this.turns) * DEG;
    const a = angleAt(this.run, p);
    this.turret.rotation.y = a * DEG;
    this.drive.getObjectByName("pinion")!.rotation.y = -a * DEG * (84 / 24);
    this.look(p);
    this.shoot(p, (at) => facingAt(this.run, at));
    return a;
  }
}

/** Turns of cable in the tray with the turret in the middle of its travel. */
const COIL = 2.4,
  FIXED_END = 1.02;

/** A schematic cable lies in a tray like a clock spring. Winding it up pulls it tighter; the stops protect it. */
export class SingleTurret extends Ring {
  private cable: THREE.Mesh;
  private pin = this.kit.box(0.12, 0.2, 0.1, this.kit.m.signalSolid);
  private stops = [0, 1].map(() => this.kit.box(0.1, 0.41, 0.12, this.kit.m.gunmetal));
  private last = NaN;
  constructor() {
    super();
    const k = this.kit;
    this.cable = k.mesh(new THREE.BufferGeometry(), k.m.cable);
    const tray = new THREE.Group();
    tray.add(this.cable);
    this.part("cable", tray, [RING_X, 1.118, 0], [0, 0.3, 0], [FIXED_END, 0, 0], this.base);
    this.base.add(...this.stops);
    put(this.turret, k.box(0.09, 0.045, 0.34, k.m.gunmetal), 0, 0.061, 0.984);
    this.pin.position.set(0, 0.02, 1.13);
    this.turret.add(this.pin);
  }
  protected travel() {
    return this.tune.travel ?? TUNE.travel.start;
  }
  protected animate(p: number) {
    const a = this.turn(p),
      half = this.travel() / 2;
    this.l.wheel.rotation.z = -spin(p);
    // Up to a full turn a pin meets a block on the robot. For more travel teams stop it in software or with a sliding stop.
    this.stops.forEach((s, i) => {
      const at = -Math.PI / 2 + (i ? -1 : 1) * (half * DEG + 0.1);
      s.visible = half <= 180;
      s.position.set(RING_X + Math.cos(at) * 1.13, RING_Y - 0.12, -Math.sin(at) * 1.13);
      s.rotation.y = at;
    });
    if (a !== this.last) this.wind(a * DEG);
    this.last = a;
  }
  /** The outer end stays on the robot, the inner end turns with the turret. Slack outside the tray is omitted. */
  private wind(a: number) {
    const total = COIL * 2 * Math.PI + a;
    // Schematic spiral. Keep adjacent turns apart and the central bore open at either travel limit.
    const inner = 0.742,
      points: THREE.Vector3[] = [];
    for (let i = 0; i <= 140; i++) {
      const t = i / 140,
        r = mix(inner, FIXED_END, t),
        at = total * (1 - t);
      points.push(new THREE.Vector3(Math.cos(at) * r, 0, -Math.sin(at) * r));
    }
    this.cable.geometry.dispose();
    this.cable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 280, 0.028, 7);
  }
  dispose() {
    this.cable.geometry.dispose();
    super.dispose();
  }
}
/** Height of each copper band under the ring gear. */
const BANDS = [-0.25, -0.35, -0.45],
  LIFT = 0.42;

/**
 * Concept only. A slip ring with a hollow bore: a drum with copper bands turns with the ring, brushes on the chassis
 * press against it, and the balls come up through the middle. No cable crosses the joint, so nothing can wind up.
 * Drawn large to be seen. R612 asks for an unmodified commercial slip ring on a real robot.
 */
export class EndlessTurret extends Ring {
  protected high = 2.7;
  view = { camera: [0.1, 4.9, 12.1] as XYZ, target: [1.15, 2.0, -0.4] as XYZ };
  constructor() {
    super(LIFT);
    const k = this.kit;
    const drum = new THREE.Group();
    const flat = (r: number, w: number, bore: number, y: number, mat: THREE.Material) => (put(drum, k.disc(r, w, mat, bore), 0, y, 0).rotation.x = Math.PI / 2);
    flat(0.845, 0.36, 0.74, -0.35, k.m.housing);
    for (const y of BANDS) flat(0.873, 0.036, 0.8, y, k.m.brass);
    for (const y of [-0.175, -0.53]) flat(0.92, 0.012, 0.74, y, k.m.brushed);
    this.part("joint", rigid(k, drum), [0, 0, 0], [0, -0.3, 0], [0.61, -0.35, 0.63], this.turret);

    // One spring finger per band, held by a block that is bolted to the deck.
    const holder = new THREE.Group(), mid = RING_Y + LIFT - 0.35;
    put(holder, k.box(0.26, 0.38, 0.1, k.m.housing), 0, mid, 1.14);
    put(holder, k.box(0.3, mid - 0.79, 0.035, k.m.brushed), 0, (mid + 1.19) / 2, 1.208);
    put(holder, k.box(0.3, 0.035, 0.2, k.m.brushed), 0, 1.012, 1.29);
    for (const x of [-0.09, 0.09]) put(holder, k.bar(0.03, 0.03, k.m.gunmetal), x, 1.043, 1.31).rotation.x = Math.PI / 2;
    for (const y of BANDS) {
      const at = RING_Y + LIFT + y;
      put(holder, k.box(0.09, 0.014, 0.17, k.m.brass), 0, at, 1.01);
      put(holder, k.box(0.12, 0.05, 0.034, k.m.gunmetal), 0, at, 0.905);
      // The lead stays on the robot.
      const x = (y - BANDS[1]) * 0.8;
      const lead = new THREE.CatmullRomCurve3([[x, at, 1.22], [x, at - 0.02, 1.31], [x * 1.4, 1.2, 1.37], [x * 1.6, 0.98, 1.36]].map((q) => new THREE.Vector3(...q)));
      put(holder, k.mesh(new THREE.TubeGeometry(lead, 16, 0.018, 7), k.m.cable), 0, 0, 0);
    }
    this.part("brush", rigid(k, holder), [0, 0, 0], [0, 0, 0.5], [0, mid + 0.1, 1.19], this.base);

    // The raised pinion motor stands in a clamp on three posts.
    const mount = new THREE.Group(), px = -1 - 24 / 84;
    for (const y of [1.02, RING_Y + LIFT - 0.17]) put(mount, k.disc(0.3, 0.03, k.m.gunmetal, 0.075 + (y < 1.1 ? 0.12 : 0)), px, y, 0).rotation.x = Math.PI / 2;
    for (const a of [90, 180, 270]) put(mount, k.bar(LIFT + 0.12, 0.028, k.m.brushed, 14), px + 0.25 * Math.cos(a * DEG), 1.02 + (LIFT + 0.12) / 2, 0.25 * Math.sin(a * DEG)).rotation.x = Math.PI / 2;
    this.base.add(rigid(k, mount));
  }
  protected travel() {
    return null;
  }
  protected animate(p: number) {
    this.turn(p);
    this.l.wheel.rotation.z = -spin(p);
  }
}
export type { XYZ };
