import * as THREE from "three";
import { Kit, Mechanism, mix, seg, type XYZ } from "../parts";

/*
 * Five-stage cycle run by both drivetrains, so the same manoeuvre can be compared:
 * 0.0 forward, 0.2 move sideways, 0.4 rotate, 0.6 drive and rotate together, 0.8 pushed from the side.
 */
function frame(k: Kit) {
  const g = new THREE.Group();
  for (const s of [-1, 1])
    for (const o of [0, 1]) {
      const p = k.plate([[-2, 0], [2, 0], [2, 0.5], [1.75, 0.68], [-1.75, 0.68], [-2, 0.5]], 0.05, k.m.frame, [[-0.65, 0.34, 0.16], [0.65, 0.34, 0.16], [0, 0.34, 0.16]]);
      p.position.set(0, 0.22, s * (o ? 1.72 : 1.05));
      g.add(p);
    }
  for (const x of [-1.85, -0.7, 0.7, 1.85]) {
    const b = k.bar(3.44, 0.05, k.m.brass, 16);
    b.position.set(x, 0.78, 0);
    g.add(b);
  }
  const hub = k.box(1.4, 0.34, 1.0, k.m.housing);
  hub.position.set(-0.7, 0.62, 0);
  const battery = k.box(0.7, 0.5, 1.3, k.m.gunmetal);
  battery.position.set(0.85, 0.6, 0);
  g.add(hub, battery);
  const nose = k.plate([[0, 0], [0.34, 0.2], [0, 0.4]], 0.03, k.m.brass);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(1.3, 0.84, 0.2);
  g.add(nose);
  return g;
}

abstract class Drive extends Mechanism {
  protected bot = new THREE.Group();
  protected wheels: THREE.Group[] = [];
  protected arrows: THREE.Mesh[] = [];
  protected push = this.kit.arrow(this.kit.m.signal);
  view = { camera: [5.3, 7.1, 8.2] as XYZ, target: [0, 0.2, 0] as XYZ };

  constructor() {
    super();
    const k = this.kit;
    this.root.add(this.bot);
    this.bot.scale.setScalar(0.8);
    // Floor tiles, 24 in. pitch at the robot's own scale.
    const grid = new THREE.Group();
    const pitch = 6.096 * 0.72 * 0.5;
    const mat = new THREE.MeshBasicMaterial({ color: "#8d8c87", transparent: true, opacity: 0.35 });
    for (let i = -2; i <= 2; i++) {
      const a = k.box(pitch * 4, 0.004, 0.012, mat as unknown as THREE.MeshPhysicalMaterial);
      a.position.set(0, 0.004, i * pitch);
      const b = k.box(0.012, 0.004, pitch * 4, mat as unknown as THREE.MeshPhysicalMaterial);
      b.position.set(i * pitch, 0.004, 0);
      grid.add(a, b);
    }
    this.root.add(grid);
    this.part("frame", frame(k), [0, 0, 0], [0, 1.0, 0], [-1.7, 0.85, 1.72], this.bot);
    this.push.scale.set(1.5, 1, 2.2);
    this.push.rotation.y = -Math.PI / 2;
    this.root.add(this.push);
  }

  protected addWheel(id: string, wheel: THREE.Group, x: number, side: 1 | -1) {
    this.part(id, wheel, [x, 0.52, side * 1.38], [0, 0, side * 1.1], [0, 0, side * 0.22], this.bot);
    this.wheels.push(wheel);
    const motor = this.kit.motor(0.95, 0.18);
    if (side < 0) motor.rotation.y = Math.PI;
    const holder = new THREE.Group();
    holder.add(motor);
    this.part(`${id}-motor`, holder, [x, 0.52, side * 0.62], [0, 0, side * 0.35], [0, 0, 0], this.bot);
    const arrow = this.kit.arrow(this.kit.m.signal);
    arrow.position.set(x, 1.35, side * 1.38);
    this.bot.add(arrow);
    this.arrows.push(arrow);
  }

  /** Signed wheel-speed arrows along the robot's x axis. */
  protected show(speeds: number[]) {
    speeds.forEach((s, i) => {
      const a = this.arrows[i];
      a.visible = Math.abs(s) > 0.04;
      a.scale.set(1.15 * s, 1, 1.4);
    });
  }
  protected pushed(p: number, z: number) {
    const on = p > 0.8;
    this.push.visible = on;
    this.push.position.set(this.bot.position.x, 0.5, z - 2.75 + seg(p, 0.8, 0.88) * 0.3);
  }
}

const vel = (f: (p: number) => number, p: number) => (f(Math.min(1, p + 0.004)) - f(Math.max(0, p - 0.004))) / 0.008;

export class MecanumDrive extends Drive {
  // Order: front-left, front-right, rear-left, rear-right. Left is -z when facing +x.
  constructor() {
    super();
    const k = this.kit;
    this.addWheel("wheel-fl", k.mecanum(1), 1.25, -1);
    this.addWheel("wheel", k.mecanum(-1), 1.25, 1);
    this.addWheel("wheel-rl", k.mecanum(-1), -1.25, -1);
    this.addWheel("wheel-rr", k.mecanum(1), -1.25, 1);
  }
  private x = (p: number) => mix(-1.0, 0.8, seg(p, 0, 0.2)) - 0.8 * seg(p, 0.6, 0.8);
  private z = (p: number) => mix(0.8, -0.8, seg(p, 0.2, 0.4)) + 0.8 * seg(p, 0.6, 0.8) + 0.7 * seg(p, 0.86, 1);
  private yaw = (p: number) => (Math.PI / 2) * seg(p, 0.4, 0.6) + (Math.PI / 2) * seg(p, 0.6, 0.8);
  protected animate(p: number) {
    this.bot.position.set(this.x(p), 0, this.z(p));
    this.bot.rotation.y = this.yaw(p);
    const driving = p < 0.8;
    // World velocity into the robot frame, then the standard mecanum inverse kinematics.
    const c = Math.cos(this.yaw(p)), s = Math.sin(this.yaw(p));
    const wx = driving ? vel(this.x, p) : 0, wz = driving ? vel(this.z, p) : 0;
    const vx = wx * c - wz * s;
    const vy = -(wx * s + wz * c); // left is -z
    const w = driving ? vel(this.yaw, p) * 1.9 : 0;
    const speeds = [vx - vy - w, vx + vy + w, vx + vy - w, vx - vy + w].map((q) => q / 26);
    const max = Math.max(1, ...speeds.map(Math.abs));
    this.show(speeds.map((q) => q / max));
    this.wheels.forEach((wheel, i) => (wheel.rotation.z = -this.integral(i, p)));
    this.pushed(p, this.bot.position.z);
  }
  private integral(i: number, p: number) {
    // Small fixed-step integration keeps scrubbing deterministic.
    let sum = 0;
    const n = 40;
    for (let j = 0; j < n; j++) {
      const q = (j / n) * Math.min(p, 0.8);
      const c = Math.cos(this.yaw(q)), s = Math.sin(this.yaw(q));
      const wx = vel(this.x, q), wz = vel(this.z, q);
      const vx = wx * c - wz * s, vy = -(wx * s + wz * c), w = vel(this.yaw, q) * 1.9;
      sum += [vx - vy - w, vx + vy + w, vx + vy - w, vx - vy + w][i];
    }
    return ((sum / n) * Math.min(p, 0.8)) / 0.37;
  }
}

export class TankDrive extends Drive {
  constructor() {
    super();
    const k = this.kit;
    this.addWheel("wheel-fl", k.traction(), 1.4, -1);
    this.addWheel("wheel", k.traction(), 1.4, 1);
    this.addWheel("wheel-ml", k.traction(0.54), 0, -1);
    this.addWheel("wheel-mr", k.traction(0.54), 0, 1);
    this.addWheel("wheel-rl", k.traction(), -1.4, -1);
    this.addWheel("wheel-rr", k.traction(), -1.4, 1);
  }
  private pose(p: number) {
    // Sideways needs turn, drive, turn back. That is the point of the comparison.
    const yaw = (Math.PI / 2) * seg(p, 0.2, 0.26) - (Math.PI / 2) * seg(p, 0.34, 0.4) + (Math.PI / 2) * seg(p, 0.4, 0.6) + (Math.PI / 2) * seg(p, 0.6, 0.8);
    let x = mix(-1.0, 0.8, seg(p, 0, 0.2));
    let z = mix(0.8, -0.8, seg(p, 0.26, 0.34));
    const a = seg(p, 0.6, 0.8) * (Math.PI / 2);
    // Combined motion is limited to an arc along the heading.
    x -= 1.1 * (1 - Math.cos(a));
    z -= 0.6 * Math.sin(a);
    return { x, z, yaw };
  }
  protected animate(p: number) {
    const a = this.pose(p), b = this.pose(Math.min(1, p + 0.004)), c0 = this.pose(Math.max(0, p - 0.004));
    this.bot.position.set(a.x, 0, a.z);
    this.bot.rotation.y = a.yaw;
    const f = ((b.x - c0.x) * Math.cos(a.yaw) - (b.z - c0.z) * Math.sin(a.yaw)) / 0.008;
    const w = ((b.yaw - c0.yaw) / 0.008) * 1.2;
    const raw = p < 0.8 ? [f - w, f + w] : [0, 0];
    const m = Math.max(26, ...raw.map(Math.abs));
    const [l, r] = raw.map((q) => q / m);
    this.show([l, r, l, r, l, r]);
    let sl = 0, sr = 0;
    const n = 60;
    for (let j = 0; j < n; j++) {
      const q = (j / n) * Math.min(p, 0.8), q2 = ((j + 1) / n) * Math.min(p, 0.8);
      const u = this.pose(q), t = this.pose(q2);
      const df = (t.x - u.x) * Math.cos(u.yaw) - (t.z - u.z) * Math.sin(u.yaw), dw = (t.yaw - u.yaw) * 1.2;
      sl += df - dw;
      sr += df + dw;
    }
    this.wheels.forEach((wheel, i) => (wheel.rotation.z = -(i % 2 ? sr : sl) / 0.37));
    this.pushed(p, a.z);
  }
}
