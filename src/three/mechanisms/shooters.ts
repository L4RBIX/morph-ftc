import * as THREE from "three";
import { Mechanism, mix, POLLEN_R, seg, type Kit, type XYZ } from "../parts";

/*
 * Shared five-stage cycle for every shooter:
 * 0.0 locate, 0.2 aim, 0.4 spin up, 0.6 feed, 0.8 launch and recover.
 */
const TARGET = new THREE.Vector3(4.3, 3.7, -2.0);

/** Schematic goal frame: the five-sided CELL mouth, drawn small and not to scale. */
function goal(k: Kit) {
  const g = new THREE.Group();
  const w = 0.75, side = 0.57, peak = 1.05;
  const outer: [number, number][] = [[-w, 0], [w, 0], [w, side], [0, peak], [-w, side]];
  const inner = outer.map(([x, y]) => [x * 0.88, y * 0.86 + 0.06] as [number, number]);
  const s = new THREE.Shape(outer.map(([x, y]) => new THREE.Vector2(x, y)));
  s.holes.push(new THREE.Path(inner.map(([x, y]) => new THREE.Vector2(x, y)).reverse()));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false });
  geo.translate(0, -0.5, -0.5);
  g.add(k.mesh(geo, k.m.gunmetal));
  g.position.copy(TARGET);
  return g;
}

type Launcher = { body: THREE.Group; wheel: THREE.Group; hood: THREE.Group; muzzle: THREE.Vector3 };

/** Single flywheel against a curved hood. Fires towards +x. */
function launcher(k: Kit, cover: (m: THREE.Mesh) => THREE.Mesh, scale = 1): Launcher {
  const body = new THREE.Group();
  const wheel = k.flywheel(0.48, 0.34);
  const cheek: [number, number][] = [[-0.75, 0], [0.62, 0], [0.7, 0.35], [0.42, 1.55], [0.1, 1.72], [-0.4, 1.6], [-0.92, 0.9]];
  for (const s of [-1, 1]) {
    const c = k.plate(cheek, 0.04, k.m.frame, [[0, 0.75, 0.12], [-0.45, 0.5, 0.13], [0.38, 0.35, 0.09], [-0.42, 1.12, 0.09]]);
    c.position.z = s * 0.46;
    body.add(s > 0 ? cover(c) : c);
  }
  for (const [x, y] of [[0.5, 0.16], [0.36, 1.42], [-0.7, 0.24]] as const) {
    const b = k.bar(0.96, 0.05, k.m.brass, 20);
    b.position.set(x, y, 0);
    body.add(b);
  }
  wheel.position.set(0, 0.75, 0);
  // Hood: arc that keeps the ball pressed on the wheel from the back over the top.
  const hood = new THREE.Group();
  const R = 0.48 + POLLEN_R * 1.86;
  const pts: THREE.Vector2[] = [];
  const a0 = Math.PI * 1.12, a1 = Math.PI * 0.56;
  for (let i = 0; i <= 26; i++) pts.push(new THREE.Vector2(Math.cos(mix(a0, a1, i / 26)) * R, Math.sin(mix(a0, a1, i / 26)) * R));
  for (let i = 26; i >= 0; i--) pts.push(new THREE.Vector2(Math.cos(mix(a0, a1, i / 26)) * (R + 0.035), Math.sin(mix(a0, a1, i / 26)) * (R + 0.035)));
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.8, bevelEnabled: false });
  geo.translate(0, 0, -0.4);
  hood.add(k.mesh(geo, k.m.clear));
  for (const z of [-0.36, 0.36]) {
    const rib = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((v) => v.clone().multiplyScalar(1.02))), { depth: 0.05, bevelEnabled: false });
    rib.translate(0, 0, z - 0.025);
    hood.add(k.mesh(rib, k.m.brass));
  }
  hood.position.copy(wheel.position);
  const motor = k.motor(0.9, 0.18);
  motor.position.set(0, 0.75, -0.95);
  body.add(wheel, hood, motor);
  body.scale.setScalar(scale);
  return { body, wheel, hood, muzzle: new THREE.Vector3(-0.1, 0.75 + 0.48 + POLLEN_R * 0.93, 0) };
}

/** Point on the ball's path around the wheel, u in [0, 1]. */
const wheelPath = (u: number, out: THREE.Vector3, hood = 0) => {
  const a = mix(Math.PI * 1.25, Math.PI * 0.55 + hood, u);
  const r = 0.48 + POLLEN_R * 0.93;
  return out.set(Math.cos(a) * r, 0.75 + Math.sin(a) * r, 0);
};

/** Gravity arc between two points; `rise` sets the apex above the straight line. */
const arc = (from: THREE.Vector3, to: THREE.Vector3, rise: number, u: number, out: THREE.Vector3) => {
  out.lerpVectors(from, to, u);
  out.y += 4 * rise * u * (1 - u);
  return out;
};

const headingTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(-(to.z - from.z), to.x - from.x);

function chassis(k: Kit) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const side = k.plate([[-2, 0], [2, 0], [2, 0.55], [1.7, 0.72], [-1.8, 0.72], [-2, 0.55]], 0.05, k.m.frame, [[-1.3, 0.3, 0.12], [1.3, 0.3, 0.12], [0, 0.36, 0.16]]);
    side.position.set(0, 0.24, s * 1.45);
    g.add(side);
    for (const x of [-1.3, 1.3]) {
      const w = k.traction(0.48, 0.26);
      w.position.set(x, 0.48, s * 1.2);
      g.add(w);
    }
  }
  for (const x of [-1.85, -0.5, 0.6, 1.85]) {
    const b = k.bar(2.9, 0.05, k.m.brass, 16);
    b.position.set(x, 0.78, 0);
    g.add(b);
  }
  const deck = k.box(3.3, 0.05, 2.5, k.m.frame);
  deck.position.y = 0.97;
  g.add(deck);
  return g;
}

const tmp = new THREE.Vector3();
const tmp2 = new THREE.Vector3();

abstract class Shooter extends Mechanism {
  protected base = new THREE.Group();
  protected ball = this.kit.ball();
  protected cam!: THREE.Group;
  protected target = goal(this.kit);
  view = { camera: [3.2, 4.6, 13.4] as XYZ, target: [1.15, 2.0, -0.4] as XYZ };
  protected near = (m: THREE.Mesh) => this.cover(m);

  constructor() {
    super();
    this.root.add(this.base, this.ball);
    this.part("target", this.target, TARGET.toArray() as XYZ, [0, 0, 0], [0, 0, 0]);
    this.target.rotation.set(-0.35, Math.PI / 2 + 0.35, 0, "YXZ");
  }

  /** World point on a launcher body from a local point. */
  protected at(body: THREE.Object3D, local: THREE.Vector3, out: THREE.Vector3) {
    this.root.updateMatrixWorld(true);
    out.copy(local);
    body.localToWorld(out);
    return this.root.worldToLocal(out);
  }

  /** Move a ball from storage, around the wheel, and out to the target. */
  protected fire(ball: THREE.Object3D, body: THREE.Object3D, p: number, feedAt: number, flyAt: number, end: number, hood = 0, rise = 1.7) {
    const feed = seg(p, feedAt, flyAt);
    const fly = Math.min(1, Math.max(0, (p - flyAt) / (end - flyAt)));
    if (fly <= 0) {
      if (feed < 0.55) tmp.set(-0.62, mix(-0.28, 0.12, feed / 0.55), 0);
      else wheelPath((feed - 0.55) / 0.45, tmp, hood);
      this.at(body, tmp, ball.position);
    } else {
      this.at(body, wheelPath(1, tmp, hood), tmp2);
      arc(tmp2.clone(), this.target.position, rise, fly, ball.position);
    }
    ball.rotation.z = feed * 5 + fly * 9;
    ball.visible = p < end + 0.005;
  }

  protected look(p: number) {
    const f = this.cam.getObjectByName("fov")!;
    f.visible = p < 0.42;
    f.scale.set(mix(0.2, 1, seg(p, 0, 0.1)), mix(0.2, 1, seg(p, 0, 0.1)), 1);
  }
}

export class FixedShooter extends Shooter {
  private l = launcher(this.kit, this.near);
  constructor() {
    super();
    const k = this.kit;
    this.part("chassis", chassis(k), [0, 0, 0], [0, -0.1, 0], [1.6, 0.6, 1.47], this.base);
    this.part("shooter", this.l.body, [0, 1, 0], [0, 1.2, 0], [0.2, 1.2, 0.48], this.base);
    this.parts.push({ id: "flywheel", node: this.l.wheel, home: this.l.wheel.position.clone(), explode: new THREE.Vector3(0, 0, 1.3), anchor: new THREE.Vector3(0, 0, 0.2) });
    this.parts.push({ id: "hood", node: this.l.hood, home: this.l.hood.position.clone(), explode: new THREE.Vector3(-0.7, 0.6, 0), anchor: new THREE.Vector3(-0.9, 0.5, 0) });
    this.cam = k.camera(3);
    this.part("camera", this.cam, [1.5, 1.2, 0.85], [0.6, 0.3, 0], [0, 0.1, 0], this.base);
  }
  protected animate(p: number) {
    const aim = headingTo(new THREE.Vector3(), this.target.position);
    const yaw = mix(aim - 0.95, aim, seg(p, 0.2, 0.4));
    this.base.rotation.y = yaw;
    this.look(p);
    this.l.wheel.rotation.z = -spin(p);
    this.fire(this.ball, this.l.body, p, 0.6, 0.8, 0.96);
  }
}

/** Flywheel angle: accelerates through spin-up, dips slightly after the shot. */
const spin = (p: number) => {
  const up = Math.max(0, p - 0.4);
  return up < 0.2 ? 55 * up * up * 2.5 : 5.5 + (up - 0.2) * 52 - 3 * seg(p, 0.8, 0.9);
};

function turretBase(k: Kit, r = 1.0) {
  const g = new THREE.Group();
  const ring = k.ring(r, r * 0.62, Math.round(r * 84));
  const race = k.disc(r * 0.86, 0.1, k.m.brushed, r * 0.64);
  race.geometry.rotateX(Math.PI / 2);
  race.position.y = -0.1;
  g.add(ring, race);
  return g;
}

function pinionDrive(k: Kit) {
  const g = new THREE.Group();
  const gear = k.gear(0.27, 24, 0.12, k.m.brass, 0.05, 0);
  gear.geometry.rotateX(-Math.PI / 2);
  gear.name = "pinion";
  const m = k.motor(0.8, 0.17);
  m.rotation.x = -Math.PI / 2;
  m.position.y = -0.48;
  g.add(gear, m);
  return g;
}

export class SingleTurret extends Shooter {
  private l = launcher(this.kit, this.near);
  private turret = new THREE.Group();
  private drive = pinionDrive(this.kit);
  constructor() {
    super();
    const k = this.kit;
    this.part("chassis", chassis(k), [0, 0, 0], [0, -0.1, 0], [1.6, 0.6, 1.47], this.base);
    this.part("ring", this.turret, [-0.1, 1.15, 0], [0, 0.8, 0], [0.7, 0.05, 0.7], this.base);
    this.turret.add(turretBase(k));
    this.part("shooter", this.l.body, [0, 0.05, 0], [0, 1.0, 0], [0.2, 1.2, 0.48], this.turret);
    this.parts.push({ id: "flywheel", node: this.l.wheel, home: this.l.wheel.position.clone(), explode: new THREE.Vector3(0, 0, 1.3), anchor: new THREE.Vector3(0, 0, 0.2) });
    this.part("pinion", this.drive, [-1.39, 1.15, 0], [-0.9, 0.3, 0], [0, 0.06, 0], this.base);
    this.cam = k.camera(3);
    this.part("camera", this.cam, [0.85, 0.35, 0.68], [0.7, 0.2, 0.3], [0, 0.1, 0], this.turret);
  }
  protected animate(p: number) {
    // The drivetrain never stops: it keeps strafing and turning under the turret.
    const drive = mix(0, 1, p);
    this.base.position.set(mix(-0.7, 0.5, drive), 0, mix(0.9, -0.5, drive));
    this.base.rotation.y = mix(-0.35, 0.75, drive);
    const aim = headingTo(this.base.position, this.target.position) - this.base.rotation.y;
    const yaw = p < 0.4 ? mix(-0.6, aim, seg(p, 0.2, 0.4)) : aim;
    this.turret.rotation.y = yaw;
    this.drive.getObjectByName("pinion")!.rotation.y = -yaw * (1 / 0.27);
    this.look(p);
    this.l.wheel.rotation.z = -spin(p);
    this.fire(this.ball, this.l.body, p, 0.6, 0.8, 0.96);
  }
}

export class DualTurret extends Shooter {
  private ls = [launcher(this.kit, this.near, 0.78), launcher(this.kit, this.near, 0.78)];
  private ts = [new THREE.Group(), new THREE.Group()];
  private second = this.kit.ball();
  constructor() {
    super();
    const k = this.kit;
    this.root.add(this.second);
    this.part("chassis", chassis(k), [0, 0, 0], [0, -0.1, 0], [1.6, 0.6, 1.47], this.base);
    this.ts.forEach((t, i) => {
      const s = i ? -1 : 1;
      this.part(i ? "ring2" : "ring", t, [-0.1, 1.15, s * 0.86], [0, 0.8, s * 0.5], [0.45, 0.05, s * 0.45], this.base);
      t.add(turretBase(k, 0.74));
      this.part(i ? "shooter2" : "shooter", this.ls[i].body, [0, 0.05, 0], [0, 1, 0], [0.2, 1.3, s * 0.48], t);
    });
    this.cam = k.camera(3);
    this.part("camera", this.cam, [1.5, 1.2, 0], [0.6, 0.2, 0], [0, 0.1, 0], this.base);
  }
  protected animate(p: number) {
    this.base.position.set(mix(-0.7, 0.4, p), 0, mix(0.8, -0.3, p));
    this.base.rotation.y = mix(-0.3, 0.55, p);
    this.root.updateMatrixWorld(true);
    this.ts.forEach((t, i) => {
      const w = this.root.worldToLocal(t.getWorldPosition(new THREE.Vector3()));
      const aim = headingTo(w, this.target.position) - this.base.rotation.y;
      t.rotation.y = p < 0.4 ? mix(i ? 0.9 : -0.9, aim, seg(p, 0.2, 0.4)) : aim;
      this.ls[i].wheel.rotation.z = -spin(p);
    });
    this.look(p);
    this.fire(this.ball, this.ls[0].body, p, 0.6, 0.78, 0.9);
    this.fire(this.second, this.ls[1].body, p, 0.68, 0.86, 0.98);
  }
}

export class AdjustableHood extends Shooter {
  private l = launcher(this.kit, this.near);
  private servo = this.kit.servo();
  constructor() {
    super();
    const k = this.kit;
    this.part("chassis", chassis(k), [0, 0, 0], [0, -0.1, 0], [1.6, 0.6, 1.47], this.base);
    this.part("shooter", this.l.body, [0, 1, 0], [0, 1.1, 0], [0.2, 1.2, 0.48], this.base);
    this.parts.push({ id: "flywheel", node: this.l.wheel, home: this.l.wheel.position.clone(), explode: new THREE.Vector3(0, 0, 1.3), anchor: new THREE.Vector3(0, 0, 0.2) });
    this.parts.push({ id: "hood", node: this.l.hood, home: this.l.hood.position.clone(), explode: new THREE.Vector3(-0.8, 0.7, 0), anchor: new THREE.Vector3(-0.5, 0.95, 0) });
    this.part("servo", this.servo, [-0.62, 0.95, 0.72], [-0.3, 0.2, 0.9], [0, 0, 0.1], this.l.body);
    this.cam = k.camera(3);
    this.part("camera", this.cam, [1.5, 1.2, 0.85], [0.6, 0.3, 0], [0, 0.1, 0], this.base);
  }
  protected animate(p: number) {
    // The robot has moved closer, so the same target needs a steeper exit.
    const near = seg(p, 0, 0.2);
    this.base.position.set(mix(-1.5, 0.4, near), 0, mix(0.8, -0.1, near));
    this.base.rotation.y = headingTo(this.base.position, this.target.position);
    const hood = mix(-0.42, 0.12, seg(p, 0.2, 0.4));
    this.l.hood.rotation.z = hood;
    this.look(p);
    this.l.wheel.rotation.z = -spin(p);
    this.fire(this.ball, this.l.body, p, 0.6, 0.8, 0.96, hood, 2.3);
  }
}
