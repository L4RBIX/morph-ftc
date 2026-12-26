import * as THREE from "three";
import type { RobotRig } from "./Rig";

/**
 * The manoeuvre every drivetrain runs in Compare, concept or real: forward, sideways, turn, all at once, pushed.
 * Millimetres and radians in the field frame; left is positive, a turn to the right is negative. The second turn goes back,
 * so the opened side stays towards the camera.
 */
const ease = (p: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const X = (p: number) => -160 + 320 * ease(p, 0, 0.2) - 160 * ease(p, 0.6, 0.8);
const Y = (p: number) => 130 - 260 * ease(p, 0.2, 0.4) + 130 * ease(p, 0.6, 0.8);
const YAW = (p: number) => (-Math.PI / 2) * (ease(p, 0.4, 0.6) - ease(p, 0.6, 0.8));
const PUSH = (p: number) => 115 * ease(p, 0.86, 1);
const rate = (f: (p: number) => number, p: number) => (f(Math.min(1, p + 0.004)) - f(Math.max(0, p - 0.004))) / 0.008;

/** Surface speed of each mecanum wheel, mm per unit of progress: front left, front right, rear left, rear right. */
function speeds(p: number, arm: number) {
  if (p >= 0.8) return [0, 0, 0, 0];
  const a = YAW(p), wx = rate(X, p), wy = rate(Y, p), w = rate(YAW, p) * arm;
  const vx = wx * Math.cos(a) + wy * Math.sin(a), vy = -wx * Math.sin(a) + wy * Math.cos(a);
  return [vx - vy - w, vx + vy + w, vx + vy - w, vx - vy + w];
}

export type Wheels = readonly [string, string, string, string];
export type Gears = readonly (readonly [node: string, wheel: number, ratio: number])[];

/** Drives a real robot through the manoeuvre. Wheel size and wheelbase come from its CAD, so nothing slips. */
export class DriveDemo {
  readonly root = new THREE.Group();
  private arrows: THREE.Mesh[] = [];
  private push: THREE.Mesh;
  private trash: { dispose(): void }[] = [];
  private radius: number;
  private arm: number;
  private at: THREE.Vector3[];

  constructor(rig: RobotRig, private wheels: Wheels, private gears: Gears = []) {
    this.at = wheels.map((w) => rig.rest(w));
    this.radius = this.at[0].y * 1000;
    // Half the wheelbase plus half the track.
    this.arm = ((this.at[0].x - this.at[2].x) / 2 + (this.at[1].z - this.at[0].z) / 2) * 1000;
    const flat = new THREE.Shape([[0, -0.03], [0.76, -0.03], [0.76, -0.1], [1, 0], [0.76, 0.1], [0.76, 0.03], [0, 0.03]].map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ShapeGeometry(flat);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: "#c8a45c", side: THREE.DoubleSide, toneMapped: false });
    const line = new THREE.BufferGeometry();
    const tile = 0.6096, pts: number[] = [];
    for (let i = -1; i <= 1; i++) pts.push(-1.5 * tile, 0, i * tile, 1.5 * tile, 0, i * tile, i * tile, 0, -1.5 * tile, i * tile, 0, 1.5 * tile);
    line.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const ink = new THREE.LineBasicMaterial({ color: "#8d8c87", transparent: true, opacity: 0.45, toneMapped: false });
    this.trash.push(geo, mat, line, ink);
    for (let i = 0; i < 4; i++) this.arrows.push(new THREE.Mesh(geo, mat));
    this.push = new THREE.Mesh(geo, mat);
    this.push.scale.set(0.16, 1, 0.22);
    this.push.rotation.y = Math.PI / 2;
    this.root.add(...this.arrows, this.push, new THREE.LineSegments(line, ink));
  }

  pose(p: number, rig: RobotRig, show: boolean) {
    const y = Y(p) + PUSH(p), yaw = YAW(p);
    rig.body.position.set(X(p) / 1000, 0, -y / 1000);
    rig.body.rotation.y = yaw;
    // A small fixed step keeps the wheel angle the same however the line is dragged.
    const n = 48, end = Math.min(p, 0.8), sum = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) speeds(((i + 0.5) / n) * end, this.arm).forEach((s, k) => (sum[k] += s));
    const now = speeds(p, this.arm), top = Math.max(1600, ...now.map(Math.abs));
    const turned = sum.map((s) => ((s / n) * end) / this.radius);
    for (const [name, wheel, ratio] of this.gears) rig.spin(name, turned[wheel] * ratio);
    this.wheels.forEach((name, i) => {
      rig.spin(name, turned[i]);
      const a = this.arrows[i], s = now[i] / top;
      a.visible = show && Math.abs(s) > 0.04;
      a.position.copy(this.at[i]).setY(this.radius / 500 + 0.03);
      a.position.applyAxisAngle(UP, yaw).add(rig.body.position);
      a.rotation.y = yaw;
      a.scale.set(0.15 * s, 1, 0.16);
    });
    this.push.visible = show && p > 0.8;
    this.push.position.set(rig.body.position.x, 0.07, rig.body.position.z + 0.45 - 0.05 * ease(p, 0.8, 0.88));
  }

  dispose() {
    this.trash.forEach((t) => t.dispose());
  }
}
const UP = new THREE.Vector3(0, 1, 0);
