import * as THREE from "three";
import { AXIS, HOOD_MIN, RELEASE, PINION_X, hoodDrive, launcher, put, rigid } from "./launcher";
import { Mechanism, mix, NECTAR_R, POLLEN_R, seg, type Kit, type XYZ } from "../parts";

/*
 * Shared five-stage cycle for every shooter:
 * 0.0 locate, 0.2 aim, 0.4 spin up, 0.6 feed, 0.8 launch and recover.
 */
export const TARGET = new THREE.Vector3(4.3, 3.7, -2.0);

/** Schematic goal frame: the five-sided CELL mouth, drawn small and not to scale. */
export function goal(k: Kit) {
  const g = new THREE.Group();
  const w = 0.876,
    side = 0.812,
    peak = 1.38;
  const outer: [number, number][] = [
    [-w, 0],
    [w, 0],
    [w, side],
    [0, peak],
    [-w, side],
  ];
  const inner = outer.map(([x, y]) => [x * 0.944, y * 0.91 + 0.056] as [number, number]);
  const s = new THREE.Shape(outer.map(([x, y]) => new THREE.Vector2(x, y)));
  s.holes.push(new THREE.Path(inner.map(([x, y]) => new THREE.Vector2(x, y)).reverse()));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSegments: 1, bevelSize: 0.009, bevelThickness: 0.01 });
  geo.translate(0, -0.636, 0);
  g.add(k.mesh(geo, k.m.gunmetal));
  for (const [x, y] of outer) {
    put(g, k.bar(0.03, 0.021, k.m.brass), 0.964 * x, y * 0.949 - 0.611, -0.014);
  }
  g.position.copy(TARGET);
  return g;
}

/** Point on the ball's path around the wheel, u in [0, 1]. */
const wheelPath = (u: number, out: THREE.Vector3, hood: number, r: number) => {
  const a = mix(Math.PI, RELEASE + hood, u);
  return out.set(Math.cos(a) * r, AXIS + Math.sin(a) * r, 0);
};

/** Gravity arc between two points; `rise` sets the apex above the straight line. */
const arc = (from: THREE.Vector3, to: THREE.Vector3, rise: number, u: number, out: THREE.Vector3) => {
  out.lerpVectors(from, to, u);
  out.y += 4 * rise * u * (1 - u);
  return out;
};

export const headingTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(-(to.z - from.z), to.x - from.x);

/** `holes` are where balls come up through the deck: x, z, radius. */
export function chassis(k: Kit, holes: [number, number, number][] = [[-0.1, 0, 0.62]]) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const web = k.plate(
      [
        [-1.88, 0],
        [1.88, 0],
        [1.99, 0.15],
        [1.99, 0.47],
        [1.82, 0.64],
        [-1.82, 0.64],
        [-1.99, 0.47],
        [-1.99, 0.15],
      ],
      0.04,
      k.m.gunmetal,
      [
        [-1.3, 0.17, 0.106],
        [1.3, 0.17, 0.106],
        [-1.7, 0.31, 0.13],
        [1.7, 0.31, 0.13],
        ...Array.from({ length: 7 }, (_, i): [number, number, number] => [(i - 3) * 0.303, 0.308, 0.103]),
      ],
    );
    put(g, web, 0, 0.31, s * 1.45);
    for (const y of [0.325, 0.933]) put(g, k.box(3.69, 0.039, 0.11, k.m.brushed), 0, y, s * 1.42);
    for (const x of [-1.3, 1.3]) {
      put(g, k.traction(0.48, 0.26), x, 0.48, s * 1.2);
      put(g, k.bar(0.14, 0.109, k.m.brushed, 32), x, 0.48, s * 1.433);
      put(g, k.bar(0.049, 0.074, k.m.brass), x, 0.48, s * 1.508);
      put(g, k.bar(0.046, 0.043, k.m.frame), x, 0.48, s * 1.514);
    }
    for (const x of [-1.87, -1.3, -0.762, 0.762, 1.3, 1.87]) {
      put(g, k.bar(0.044, 0.037, k.m.brushed), x, 0.8, s * 1.487);
    }
  }
  for (const x of [-1.87, 1.87]) {
    put(g, k.bar(2.9, 0.05, k.m.brass, 16), x, 0.8, 0);
    put(g, k.box(0.047, 0.14, 2.8, k.m.brushed), x, 0.57, 0);
  }
  const bores: [number, number, number][] = holes.map(([x, z, r]) => [x, -z, r]);
  if (holes.length === 1 && holes[0][2] >= 0.6) bores.push([-1.286, 0, 0.19]);
  for (const s of [-1, 1]) {
    for (const x of [-1.55, -1.17, 1.17, 1.55]) bores.push([x, s * 1.13, 0.122]);
    for (const x of [-1.59, 1.59]) bores.push([x, s * 0.67, 0.135]);
  }
  const deck = k.plate(
    [
      [-1.79, -1.41],
      [1.79, -1.41],
      [1.79, 1.41],
      [-1.79, 1.41],
    ],
    0.044,
    k.m.gunmetal,
    bores,
  );
  deck.rotation.x = -Math.PI / 2;
  put(g, deck, 0, 0.97, 0);
  for (const s of [-1, 1]) {
    put(g, k.box(3.42, 0.036, 0.108, k.m.frame), 0, 1.015, s * 1.37);
    for (const x of [-1.54, -0.8, 0, 0.8, 1.54]) {
      put(g, k.bar(0.037, 0.039, k.m.brushed), x, 1.044, s * 1.37).rotation.x = Math.PI / 2;
    }
  }
  return rigid(k, g);
}

const tmp = new THREE.Vector3();
const tmp2 = new THREE.Vector3();

export abstract class Shooter extends Mechanism {
  protected base = new THREE.Group();
  protected ball = this.kit.ball();
  protected cam!: THREE.Group;
  protected target = goal(this.kit);
  view = { camera: [0.1, 6.25, 12.1] as XYZ, target: [1.15, 2.0, -0.4] as XYZ };
  protected near = (m: THREE.Mesh) => this.cover(m);

  constructor() {
    super();
    this.ball.name = "pollen";
    this.root.add(this.base, this.ball);
    this.part("target", this.target, TARGET.toArray() as XYZ, [0, 0, 0], [0, 0, 0]);
    this.target.rotation.set(0.54, Math.PI / 2 + 0.35, 0, "YXZ");
  }

  /** World point on a launcher body from a local point. */
  protected at(body: THREE.Object3D, local: THREE.Vector3, out: THREE.Vector3) {
    this.root.updateMatrixWorld(true);
    out.copy(local);
    body.localToWorld(out);
    return this.root.worldToLocal(out);
  }

  /** Move a ball from storage, around the wheel, and out to the target. */
  protected fire(ball: THREE.Object3D, body: THREE.Object3D, p: number, feedAt: number, flyAt: number, end: number, hood = THREE.MathUtils.degToRad(7)) {
    const feed = seg(p, feedAt, flyAt);
    const fly = Math.min(1, Math.max(0, (p - flyAt) / (end - flyAt)));
    const radius: number = body.userData.pathRadius;
    const contact = body.getObjectByName("contact")!;
    contact.visible = fly <= 0 && feed >= 0.55;
    if (contact.visible) contact.rotation.z = mix(Math.PI, RELEASE + hood, (feed - 0.55) / 0.45);
    if (fly <= 0) {
      if (feed < 0.55) tmp.set(-radius, mix(0.14, AXIS, feed / 0.55), 0);
      else wheelPath((feed - 0.55) / 0.45, tmp, hood, radius);
      this.at(body, tmp, ball.position);
    } else {
      this.at(body, wheelPath(1, tmp, hood, radius), tmp2);
      // Match the instantaneous tangent at release. Gravity then bends the illustrative
      // trajectory to the small target in this same plane, without a kink at the lip.
      const dx = Math.hypot(this.target.position.x - tmp2.x, this.target.position.z - tmp2.z);
      const slope = Math.tan(RELEASE + hood - Math.PI / 2);
      const rise = (dx * slope - (this.target.position.y - tmp2.y)) / 4;
      arc(tmp2, this.target.position, rise, fly, ball.position);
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

/** Flywheel angle: accelerates through spin-up, dips slightly after the shot. */
export const spin = (p: number) => {
  const up = Math.max(0, p - 0.4);
  return up < 0.2 ? 55 * up * up * 2.5 : 5.5 + (up - 0.2) * 52 - 3 * seg(p, 0.8, 0.9);
};

export function turretBase(k: Kit, r = 1.0) {
  const g = new THREE.Group();
  const ring = k.ring(r, Math.max(0.49, r * 0.62), Math.round(r * 84));
  const race = k.disc(r * 0.86, 0.1, k.m.brushed, Math.max(0.5, r * 0.64));
  race.geometry.rotateX(Math.PI / 2);
  race.position.y = -0.1;
  g.add(ring, race);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    put(g, k.bar(0.04, 0.032, k.m.gunmetal), Math.sin(a) * r * 0.785, 0.054, Math.cos(a) * r * 0.785).rotation.x = Math.PI / 2;
  }
  return rigid(k, g);
}

export function pinionDrive(k: Kit) {
  const g = new THREE.Group();
  const gear = k.gear(24 / 84, 24, 0.105, k.m.brushed, 0.05, 5);
  gear.geometry.rotateX(-Math.PI / 2);
  gear.name = "pinion";
  const m = k.motor(0.8, 0.17);
  m.rotation.x = -Math.PI / 2;
  m.position.y = -0.377;
  put(g, k.bar(0.12, 0.046, k.m.brass), 0, 0, 0).rotation.x = Math.PI / 2;
  put(g, k.bar(0.048, 0.197, k.m.gunmetal, 40), 0, -0.255, 0).rotation.x = Math.PI / 2;
  g.add(gear, m);
  return g;
}

export class DualTurret extends Shooter {
  private ls = [launcher(this.kit, this.near, 0.78, POLLEN_R, false, 1), launcher(this.kit, this.near, 0.78, NECTAR_R)];
  private ts = [new THREE.Group(), new THREE.Group()];
  private second = this.kit.ball("nectarRed");
  constructor() {
    super();
    const k = this.kit;
    this.second.name = "nectar";
    this.root.add(this.second);
    this.part(
      "chassis",
      chassis(k, [
        [-0.1, 0.86, 0.46],
        [-0.1, -0.86, 0.5],
      ]),
      [0, 0, 0],
      [0, -0.1, 0],
      [1.6, 0.6, 1.47],
      this.base,
    );
    this.ts.forEach((t, i) => {
      const s = i ? -1 : 1;
      this.part(i ? "ring2" : "ring", t, [-0.1, 1.15, s * 0.86], [0, 0.8, s * 0.5], [0.45, 0.05, s * 0.45], this.base);
      t.add(turretBase(k, 0.74));
      this.part(i ? "shooter2" : "shooter", this.ls[i].body, [this.ls[i].body.userData.pathRadius * 0.78, 0.05, 0], [0, 1, 0], [0.2, 1.3, s * 0.48], t);
    });
    this.cam = k.camera(3);
    put(this.cam, k.box(0.162, 0.102, 0.245, k.m.brushed), 0, -0.163, 0);
    this.part("camera", this.cam, [1.5, 1.2, 0], [0.6, 0.2, 0], [0, 0.1, 0], this.base);
  }
  protected animate(p: number) {
    this.base.position.set(mix(-0.7, 0.4, p), 0, mix(0.8, -0.3, p));
    this.base.rotation.y = mix(-0.3, 0.55, p);
    this.root.updateMatrixWorld(true);
    this.ts.forEach((t, i) => {
      const w = this.root.worldToLocal(t.getWorldPosition(new THREE.Vector3()));
      const aim = headingTo(w, this.target.position) - this.base.rotation.y;
      t.rotation.y = p < 0.4 ? mix(i ? 0.2 : -0.2, aim, seg(p, 0.2, 0.4)) : aim;
      this.ls[i].wheel.rotation.z = -spin(p);
    });
    this.look(p);
    this.fire(this.ball, this.ls[0].body, p, 0.6, 0.78, 0.9);
    this.fire(this.second, this.ls[1].body, p, 0.68, 0.86, 0.98);
  }
}

export class AdjustableHood extends Shooter {
  private l = launcher(this.kit, this.near, 1, POLLEN_R, true);
  private servo = hoodDrive(this.kit);
  view = { camera: [-2.65, 3.36, 8.23] as XYZ, target: [0.36, 1.34, 0] as XYZ };
  constructor() {
    super();
    const k = this.kit;
    // Short section of the robot frame in the isolated cutaway.
    const frame = new THREE.Group();
    for (const side of [-1, 1]) {
      const rail = k.plate(
        [
          [-1.36, 0],
          [0.87, 0],
          [0.87, 0.28],
          [-1.36, 0.28],
        ],
        0.033,
        k.m.gunmetal,
        Array.from({ length: 11 }, (_, i) => [-1.235 + i * 0.2, 0.14, 0.07]),
      );
      put(frame, rail, 0, 0, 0.5 * side);
      for (const y of [0.015, 0.28]) put(frame, k.box(2.23, 0.03, 0.13, k.m.brushed), -0.245, y, 0.5 * side);
      for (const x of [-1.235, 0.765]) put(frame, k.bar(0.06, 0.059, k.m.brass), x, 0.14, 0.536 * side);
    }
    for (const x of [-1.235, 0.765]) put(frame, k.bar(1.09, 0.07, k.m.brushed, 24), x, 0.14, 0);
    this.part("chassis", rigid(k, frame), [0, 0, 0], [0, -0.2, 0], [0.5, 0.14, 0.5], this.base);
    this.target.position.set(2.36, 2.2, 0);
    this.target.scale.setScalar(0.96);
    this.target.rotation.y = Math.PI / 2;
    this.parts.find((part) => part.id === "target")!.home.copy(this.target.position);
    this.part("shooter", this.l.body, [0, 0.348, 0], [0, 1.1, 0], [0.2, 1.2, 0.48], this.base);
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
      explode: new THREE.Vector3(-0.8, 0.7, 0),
      anchor: new THREE.Vector3(-1.056, 0.66, 0.42),
    });
    this.part("servo", this.servo.mount, [PINION_X, AXIS, 0.621], [-0.3, 0.2, 0.9], [0, 0, 0.1], this.l.body);
    this.cam = k.camera(1.36);
    this.part("camera", this.cam, [0.755, 0.417, 0.41], [0.6, 0.3, 0], [0, 0.1, 0], this.base);
  }
  protected animate(p: number) {
    // The robot has moved closer, so the same target needs a steeper exit.
    this.base.position.x = mix(-0.2, 0, seg(p, 0, 0.2));
    this.base.rotation.y = headingTo(this.base.position, this.target.position);
    const hood = this.tune.hood === undefined ? mix(HOOD_MIN, THREE.MathUtils.degToRad(7), seg(p, 0.2, 0.4)) : THREE.MathUtils.degToRad(this.tune.hood);
    this.l.hood.rotation.z = hood;
    this.servo.pinion.rotation.z = (-hood * 36) / 24;
    this.look(p);
    this.l.wheel.rotation.z = -spin(p);
    this.fire(this.ball, this.l.body, p, 0.6, 0.8, 0.96, hood);
  }
}
