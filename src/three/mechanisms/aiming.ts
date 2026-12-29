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
  /** Moment the ball leaves. It waits if the shooter does not face the target then. */
  protected shoot(p: number, facing: (p: number) => boolean) {
    const ready = facing(0.74) && facing(0.8);
    this.fire(this.ball, this.l.body, ready ? p : Math.min(p, 0.66), 0.6, 0.8, 0.96);
  }
  protected bearing() {
    const angle = this.tune.heading ?? TUNE.heading.start;
    this.target.position.set(distance * Math.cos(angle * DEG), TARGET.y, -distance * Math.sin(angle * DEG));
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

  constructor() {
    super();
    const k = this.kit;
    this.part("chassis", chassis(k, [[0, 0, 0.62]]), [0, 0, 0], [0, -0.1, 0], [1.6, 0.6, 1.47], this.base);
    this.part("ring", this.turret, [RING_X, RING_Y, 0], [0, 0.8, 0], [0.7, 0.05, 0.7], this.base);
    this.turret.add(turretBase(k));
    // A thin section annular bearing supports the gear above the cable/brush tray.
    for (const [radius, bore, y, width] of [
      [0.81, 0.597, 1.031, 0.05],
      [0.697, 0.6, 1.132, 0.14],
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
    this.part("pinion", this.drive, [-1 - 24 / 84, RING_Y, 0], [-0.9, 0.3, 0], [0, 0.06, 0], this.base);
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
/** Concept only. A stationary brush and annular track represent a rotary interface.
 * Conductors and internal contacts are omitted. No inspection eligibility is assumed. */
export class EndlessTurret extends Ring {
  constructor() {
    super();
    const k = this.kit;
    const joint = new THREE.Group();
    const carrier = k.disc(1.029, 0.039, k.m.frame, 0.804);
    carrier.rotation.x = Math.PI / 2;
    joint.add(carrier);
    for (const r of [0.914, 1.007]) {
      const track = k.disc(r, 0.035, k.m.brass, r - 0.059);
      put(joint, track, 0, -0.045, 0).rotation.x = Math.PI / 2;
    }
    this.part("joint", rigid(k, joint), [0, -0.148, 0], [0, -0.36, 0], [0, -0.045, 0.983], this.turret);

    // Section of a rotary contact, shown enlarged to distinguish the two paths.
    const holder = new THREE.Group();
    put(holder, k.box(0.33, 0.082, 0.27, k.m.frame), 0, 0, 0.182);
    put(holder, k.box(0.36, 0.032, 0.318, k.m.brushed), 0, -0.047, 0.182);
    for (const s of [-1, 1]) {
      const x = s * 0.087,
        r = s > 0 ? -0.038 : 0.054;
      put(holder, k.box(0.049, 0.038, 0.248 - r, k.m.brass), x, 0.017, (r + 0.248) / 2);
      put(holder, k.box(0.054, 0.043, 0.042, k.m.gunmetal), x, 0.029, r);
      put(holder, k.bar(0.033, 0.042, k.m.brass), x, 0.055, 0.234).rotation.x = Math.PI / 2;
    }
    this.part("brush", rigid(k, holder), [0, 1.056, 0.92], [0, 0, 0.4], [0, 0.03, 0.179], this.base);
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
