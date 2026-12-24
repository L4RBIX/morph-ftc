import * as THREE from "three";
import { Mechanism, mix, POLLEN_R, seg, type Kit, type XYZ } from "../parts";

/* Five-stage cycle: 0.0 approach, 0.2 contact, 0.4 grip, 0.6 transfer, 0.8 hold. */

const v = new THREE.Vector3();
/** Follow a polyline of points with u in [0, 1]. */
const along = (pts: XYZ[], u: number, out: THREE.Vector3) => {
  const f = Math.min(pts.length - 1.0001, Math.max(0, u * (pts.length - 1)));
  const i = Math.floor(f);
  return out.set(...pts[i]).lerp(v.set(...pts[i + 1]), f - i);
};

/** Ramp and side plates shared by the ground intakes. Robot front faces +x. */
function throat(k: Kit) {
  const g = new THREE.Group();
  const side: [number, number][] = [[-2.4, 0.15], [0.9, 0.15], [1.15, 0.4], [0.75, 1.15], [-0.6, 1.9], [-2.4, 1.9]];
  const near = k.plate(side, 0.05, k.m.frame, [[-1.9, 0.55, 0.18], [-1.9, 1.35, 0.18], [-1.1, 1.45, 0.14]]);
  near.position.z = 1.3;
  const far = k.plate(side, 0.05, k.m.frame, [[-1.9, 0.55, 0.18], [-1.9, 1.35, 0.18], [-1.1, 1.45, 0.14]]);
  far.position.z = -1.3;
  g.add(near, far);
  for (const [x, y] of [[-2.2, 0.35], [-2.2, 1.7], [-0.75, 1.72]] as const) {
    const b = k.bar(2.6, 0.05, k.m.brass, 18);
    b.position.set(x, y, 0);
    g.add(b);
  }
  return { g, near };
}

function ramp(k: Kit) {
  const r = k.plate([[1.0, 0.03], [0.55, 0.1], [-0.2, 0.42], [-1.0, 0.86], [-2.3, 1.0], [-2.3, 0.95], [-1.0, 0.8], [-0.2, 0.36], [0.55, 0.05], [1.0, 0.0]], 2.4, k.m.brushed);
  return r;
}

/** Ball centres on the ramp from ground to the holding queue. */
const PATH: XYZ[] = [
  [1.05, POLLEN_R, 0], [0.72, 0.4, 0], [0.42, 0.52, 0], [0.05, 0.72, 0], [-0.4, 0.96, 0], [-0.85, 1.2, 0], [-1.3, 1.28, 0], [-1.85, 1.34, 0],
];

abstract class GroundIntake extends Mechanism {
  protected balls = [this.kit.ball(), this.kit.ball(), this.kit.ball()];
  view = { camera: [6.4, 3.9, 8.2] as XYZ, target: [0.1, 0.95, 0] as XYZ };
  constructor() {
    super();
    this.root.add(...this.balls);
  }
  /** Robot drives towards balls, drawn in the robot's own frame. */
  protected collect(p: number, contactX: number) {
    this.balls.forEach((b, i) => {
      const lane = [0, 0.76, -0.76][i];
      const start = 3.0 + i * 0.35;
      const reach = seg(p, 0, 0.24 + i * 0.02);
      const u = seg(p, 0.26 + i * 0.02, 0.8);
      if (p < 0.26 + i * 0.02) b.position.set(mix(start, contactX, reach), POLLEN_R, lane);
      else {
        along(PATH, u, b.position);
        b.position.z = lane;
      }
      b.rotation.z = (start - b.position.x) * 2.6;
    });
  }
}

export class RollerIntake extends GroundIntake {
  private front = this.kit.roller(2.9, 0.42, [-0.95, -0.62, -0.31, 0, 0.31, 0.62, 0.95]);
  private second = this.kit.roller(2.75, 0.3, [-0.62, 0, 0.62]);
  private motor = this.kit.motor(0.9, 0.18);
  constructor() {
    super();
    const k = this.kit;
    const { g, near } = throat(k);
    this.part("frame", g, [0, 0, 0], [0, 0, 0], [-1.6, 1.9, 1.3]);
    this.cover(near);
    this.part("ramp", ramp(k), [0, 0, 0], [0, -0.9, 0], [-0.2, 0.4, 1.0]);
    this.part("roller", this.front, [0.78, 1.0, 0], [1.1, 0.9, 0], [0, 0.42, 0.95]);
    this.part("transfer", this.second, [-0.85, 1.83, 0], [-0.1, 1.2, 0], [0, 0.3, 0.62]);
    this.part("motor", this.motor, [-0.1, 1.28, -1.9], [0, 0.4, -1.0], [0, 0.1, 0]);
  }
  protected animate(p: number) {
    this.front.rotation.z = p * 26;
    this.second.rotation.z = p * 30;
    this.collect(p, 1.1);
  }
}

export class DeployableIntake extends GroundIntake {
  private arm = new THREE.Group();
  private front = this.kit.roller(2.5, 0.36, [-0.8, -0.4, 0, 0.4, 0.8]);
  private second = this.kit.roller(2.75, 0.3, [-0.62, 0, 0.62]);
  private env = new THREE.Group();
  constructor() {
    super();
    const k = this.kit;
    const { g, near } = throat(k);
    this.part("frame", g, [0, 0, 0], [0, 0, 0], [-1.6, 1.9, 1.3]);
    this.cover(near);
    this.part("ramp", ramp(k), [0, 0, 0], [0, -0.9, 0], [-0.2, 0.4, 1.0]);
    this.part("arm", this.arm, [-0.35, 1.62, 0], [0.9, 0.7, 0], [1.0, -0.3, 1.42]);
    for (const s of [-1, 1]) {
      const a = k.plate([[-0.14, -0.14], [0.12, -0.16], [1.55, -0.72], [1.85, -0.72], [1.85, -0.5], [1.6, -0.42], [0.14, 0.14], [-0.14, 0.14]], 0.05, k.m.frame, [[0, 0, 0.06], [0.8, -0.28, 0.08]]);
      a.position.z = s * 1.42;
      this.arm.add(a);
    }
    const cross = k.bar(2.84, 0.05, k.m.brass, 18);
    cross.position.set(1.0, -0.36, 0);
    this.arm.add(cross);
    this.part("roller", this.front, [1.72, -0.62, 0], [0.8, 0.2, 0], [0, 0.36, 0.8], this.arm);
    this.part("transfer", this.second, [-0.85, 1.83, 0], [-0.1, 1.2, 0], [0, 0.3, 0.62]);
    const servo = k.servo();
    this.part("pivot", servo, [-0.35, 1.62, 1.66], [0, 0.4, 0.9], [0, 0.1, 0.1]);
    // Starting-size boundary the stowed arm must respect.
    const wall = k.mesh(new THREE.PlaneGeometry(3, 3.6), k.m.boundary);
    wall.rotation.y = Math.PI / 2;
    wall.position.set(0, 1.8, 0);
    this.env.add(wall);
    this.part("envelope", this.env, [1.22, 0, 0], [0, 0, 0], [0, 3.3, 1.2]);
  }
  protected animate(p: number) {
    const down = seg(p, 0, 0.2) * (1 - seg(p, 0.82, 0.98));
    this.arm.rotation.z = mix(1.52, 0, down);
    this.env.visible = p < 0.2 || p > 0.84;
    this.front.rotation.z = -p * 26;
    this.second.rotation.z = p * 30;
    this.collect(p, 1.32);
  }
}

/** Pulls POLLEN out of the bottom opening of a FLOWER. */
export class FlowerIntake extends Mechanism {
  private stack = [0, 1, 2, 3].map(() => this.kit.ball());
  private arm = new THREE.Group();
  private tip = this.kit.roller(0.62, 0.24, [0], 0.4);
  private second = this.kit.roller(2.4, 0.32, [-0.5, 0, 0.5]);
  view = { camera: [5.6, 4.4, 10.4] as XYZ, target: [0.5, 2.05, 0] as XYZ };
  constructor() {
    super();
    const k = this.kit;
    // FLOWER: schematic from manual dimensions. Top opening 21.5 in. up, retrieval opening 3.55 in. tall.
    const flower = new THREE.Group();
    const flat = (r: number, bore: number, y: number, w: number, mat: THREE.Material) => {
      const d = k.disc(r, w, mat, bore);
      d.geometry.rotateX(Math.PI / 2);
      d.position.y = y;
      flower.add(d);
    };
    flat(0.62, 0.508, 5.42, 0.09, k.m.gunmetal);
    flat(0.62, 0.45, 3.1, 0.09, k.m.gunmetal);
    flat(0.62, 0.45, 1.06, 0.09, k.m.gunmetal);
    flat(0.62, 0.354, 0.06, 0.1, k.m.gunmetal);
    for (const a of [2.4, 3.9, 0.75, 5.5]) {
      const post = k.bar(5.4, 0.045, k.m.brushed, 14);
      post.rotation.x = Math.PI / 2;
      post.position.set(Math.cos(a) * 0.57, 2.72, Math.sin(a) * 0.57);
      if (a > 5 || a < 1 ? false : true) flower.add(post);
    }
    this.part("flower", flower, [2.6, 0, 0], [0.9, 0, 0], [0.2, 5.4, 0.55]);
    this.stack.forEach((b) => this.root.add(b));
    const side: [number, number][] = [[-2.6, 0.2], [0.35, 0.2], [0.35, 0.8], [-0.7, 2.0], [-2.6, 2.0]];
    const g = new THREE.Group();
    const near = k.plate(side, 0.05, k.m.frame, [[-2.1, 0.6, 0.18], [-2.1, 1.5, 0.18], [-1.2, 1.5, 0.14]]);
    near.position.z = 1.15;
    const far = k.plate(side, 0.05, k.m.frame, [[-2.1, 0.6, 0.18], [-2.1, 1.5, 0.18], [-1.2, 1.5, 0.14]]);
    far.position.z = -1.15;
    g.add(near, far);
    this.cover(near);
    this.part("frame", g, [0, 0, 0], [-0.4, 0, 0], [-1.6, 2, 1.15]);
    const rampPlate = k.plate([[1.75, 0.04], [0.9, 0.12], [-0.2, 0.42], [-1.1, 0.9], [-2.5, 1.02], [-2.5, 0.97], [-1.1, 0.84], [-0.2, 0.36], [0.9, 0.07], [1.75, 0.0]], 0.84, k.m.brushed);
    this.part("ramp", rampPlate, [0, 0, 0], [0, -0.8, 0], [0.4, 0.2, 0.4]);
    for (const s of [-1, 1]) {
      const a = k.plate([[-0.14, -0.12], [0.12, -0.15], [1.75, -0.62], [2.02, -0.6], [2.0, -0.42], [0.14, 0.14], [-0.14, 0.14]], 0.05, k.m.frame, [[0, 0, 0.06]]);
      a.position.z = s * 0.34;
      this.arm.add(a);
    }
    this.part("arm", this.arm, [-0.1, 1.45, 0], [0.4, 0.9, 0], [1, -0.32, 0.36]);
    this.part("roller", this.tip, [1.92, -0.52, 0], [0.4, 0.3, 0], [0, 0.24, 0.2], this.arm);
    this.part("transfer", this.second, [-1.25, 1.85, 0], [0, 1, 0], [0, 0.32, 0.5]);
  }
  protected animate(p: number) {
    const advance = seg(p, 0, 0.2);
    const back = seg(p, 0.84, 1);
    const x = mix(-1.1, 0, advance) - 1.1 * back;
    for (const id of ["frame", "ramp", "arm", "transfer"]) this.parts.find((q) => q.id === id)!.node.position.x += x;
    this.arm.rotation.z = mix(0.5, 0, seg(p, 0.12, 0.24)) + 0.4 * back;
    this.tip.rotation.z = -Math.max(0, p - 0.2) * 34;
    this.second.rotation.z = p * 24;
    const pull = seg(p, 0.38, 0.8);
    const drop = seg(p, 0.55, 0.72);
    const pitch = POLLEN_R * 2;
    this.stack.forEach((b, i) => {
      if (i === 0) {
        along([[2.6, 0.46, 0], [2.1, 0.44, 0], [1.4, 0.46, 0], [0.7, 0.55, 0], [-0.2, 0.8, 0], [-1.1, 1.27, 0], [-1.7, 1.33, 0]], pull, b.position);
        if (pull >= 1) b.position.x += x;
        b.rotation.z = pull * 9;
      } else b.position.set(2.6, 0.46 + pitch * (i - drop), 0);
    });
  }
}
