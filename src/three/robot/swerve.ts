import * as THREE from "three";
import type { RobotRig } from "./Rig";

/**
 * The manoeuvre of drive.ts for robots whose wheels steer: forward, sideways, turn, all at once, pushed. The robot is in
 * the same places at the same moments, so it can stand next to a mecanum one. Between the stages it waits while the wheels
 * steer. Every wheel points along its own path and rolls without slipping. No wheel steers more than a quarter turn at a
 * time: beyond that it rolls backwards instead, as teams program it.
 */
export type SwerveModule = {
  /** Node that steers about its own vertical axis. */
  steer: string;
  /** Node that rolls; a child of the steering node. */
  wheel: string;
  /** Other shafts of the module: node, turns per wheel turn, turns per steering turn. */
  gears?: readonly (readonly [node: string, roll: number, steer: number])[];
};
export type Swerve = {
  modules: readonly SwerveModule[];
  /** The team's code has a locked position with the wheels in an X; shown when the robot is pushed. Without it they stay as they were. */
  lock?: boolean;
  /** Arrows float outside the corners: this far out from the steering axis and up from the floor, millimetres. */
  arrows?: readonly [out: number, up: number];
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => {
  const k = clamp(t);
  return k * k * (3 - 2 * k);
};
/** Share of every stage in which the robot stands and the wheels steer. */
const STEER = 0.16;
type Step = readonly [front: number, left: number, turn: number];
/** Where the robot starts and what each stage adds, on the field; radians to the left. */
export type Path = { start: Step; legs: readonly [Step, Step, Step, Step] };
/** Millimetres. The same places as in drive.ts. */
const FIELD: Path = { start: [-160, 130, 0], legs: [[320, 0, 0], [0, -260, 0], [0, 0, -Math.PI / 2], [-160, 130, -Math.PI / 2]] };
const stage = (p: number, i: number) => clamp(p / 0.2 - i);
const done = (t: number) => ease((t - STEER) / (1 - STEER));
const near = (from: number, to: number) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from));
/** The same line on the floor, forwards or backwards, whichever is the shorter turn. */
const line = (from: number, to: number) => from + Math.atan(Math.tan(near(from, to) - from));

export function place(p: number, path = FIELD) {
  const at: [number, number, number] = [...path.start];
  path.legs.forEach((leg, i) => leg.forEach((d, k) => (at[k] += d * done(stage(p, i)))));
  return at;
}
/** Which way a wheel at (f, l) moves over the floor in stage i, in the robot's own frame, per unit of the stage. */
function pull([dx, dy, da]: Step, yaw: number, f: number, l: number) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [dx * c + dy * s - da * l, -dx * s + dy * c + da * f] as const;
}

export type Track = { steer: Float32Array; roll: Float32Array; along: Float32Array; speed: Float32Array };
const N = 1000;

/** Steering angle and travel of one wheel over the whole line, worked out once so that dragging cannot change them. */
export function track(f: number, l: number, radius: number, lock: boolean, path = FIELD): Track {
  const steer = new Float32Array(N + 1), roll = new Float32Array(N + 1), along = new Float32Array(N + 1), speed = new Float32Array(N + 1);
  let now = 0, from = 0, turned = 0, last = -1;
  for (let k = 0; k <= N; k++) {
    const p = k / N, i = Math.min(4, Math.floor(p * 5 + 1e-9)), t = p * 5 - i;
    if (i !== last) [from, last] = [now, i];
    if (i === 4) {
      now = lock ? from + (line(from, Math.atan2(l, f)) - from) * ease(t / 0.28) : from;
    } else {
      const yaw = place(p, path)[2], [vf, vl] = pull(path.legs[i], yaw, f, l), way = Math.atan2(vl, vf);
      now = t < STEER ? from + (line(from, way) - from) * ease(t / STEER) : line(now, way);
      // Middle of the step before this one: exact enough that the wheel does not creep.
      const u = (t - 0.5 / (N / 5) - STEER) / (1 - STEER), rate = u > 0 && u < 1 ? (6 * u * (1 - u)) / (1 - STEER) : 0;
      const v = Math.hypot(vf, vl) * rate;
      turned += ((Math.cos(now - way) > 0 ? v : -v) / (N / 5)) / radius;
      along[k] = way;
      speed[k] = v * 5;
    }
    steer[k] = now;
    roll[k] = turned;
  }
  return { steer, roll, along, speed };
}

/** The track at one moment: steering angle, wheel angle, speed over the floor and its direction. */
export function sample(t: Track, p: number) {
  const k = clamp(p) * N, i = Math.min(N - 1, Math.floor(k)), share = k - i;
  const read = (a: Float32Array) => a[i] + (a[i + 1] - a[i]) * share;
  return { steer: read(t.steer), roll: read(t.roll), speed: read(t.speed), along: t.along[Math.round(k)] };
}

/** Drives a real swerve robot through the manoeuvre. Wheel size and wheelbase come from its CAD. */
export class SwerveDemo {
  readonly root = new THREE.Group();
  private arrows: THREE.Mesh[] = [];
  private push: THREE.Mesh;
  private trash: { dispose(): void }[] = [];
  private at: (readonly [front: number, left: number])[];
  private tracks: Track[];
  private top: number;

  constructor(rig: RobotRig, private setup: Swerve) {
    const { modules, lock = false } = setup;
    this.at = modules.map((m) => {
      const o = rig.rest(m.steer);
      return [o.x * 1000, -o.z * 1000] as const;
    });
    this.tracks = modules.map((m, i) => track(...this.at[i], rig.rest(m.wheel).y * 1000, lock));
    this.top = Math.max(...this.tracks.map((t) => Math.max(...t.speed)));
    const flat = new THREE.Shape([[0, -0.03], [0.76, -0.03], [0.76, -0.1], [1, 0], [0.76, 0.1], [0.76, 0.03], [0, 0.03]].map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ShapeGeometry(flat);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: "#c8a45c", side: THREE.DoubleSide, toneMapped: false });
    const floor = new THREE.BufferGeometry();
    const tile = 0.6096, pts: number[] = [];
    for (let i = -1; i <= 1; i++) pts.push(-1.5 * tile, 0, i * tile, 1.5 * tile, 0, i * tile, i * tile, 0, -1.5 * tile, i * tile, 0, 1.5 * tile);
    floor.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const ink = new THREE.LineBasicMaterial({ color: "#8d8c87", transparent: true, opacity: 0.45, toneMapped: false });
    this.trash.push(geo, mat, floor, ink);
    this.arrows = modules.map(() => new THREE.Mesh(geo, mat));
    this.push = new THREE.Mesh(geo, mat);
    this.push.scale.set(0.16, 1, 0.22);
    this.push.rotation.y = Math.PI / 2;
    this.root.add(...this.arrows, this.push, new THREE.LineSegments(floor, ink));
  }

  pose(p: number, rig: RobotRig, show: boolean) {
    const [x, y, yaw] = place(p);
    const [out, up] = this.setup.arrows ?? [55, 110];
    rig.body.position.set(x / 1000, 0, -y / 1000);
    rig.body.rotation.y = yaw;
    this.setup.modules.forEach((m, i) => {
      const { steer, roll, speed, along } = sample(this.tracks[i], p), [f, l] = this.at[i];
      rig.spin(m.steer, steer);
      rig.spin(m.wheel, roll);
      for (const [node, perRoll, perSteer] of m.gears ?? []) rig.spin(node, roll * perRoll + steer * perSteer);
      const a = this.arrows[i], s = speed / this.top;
      a.visible = show && p < 0.8 && s > 0.04;
      a.position.set(f + Math.sign(f) * out, up, -(l + Math.sign(l) * out)).multiplyScalar(0.001).applyAxisAngle(UP, yaw).add(rig.body.position);
      a.rotation.y = yaw + along;
      a.scale.set(0.05 + 0.13 * s, 1, 0.16);
    });
    // Nothing gives way: the arrow comes up to the robot and stops there.
    this.push.visible = show && p > 0.8;
    this.push.position.set(rig.body.position.x, 0.07, rig.body.position.z + 0.45 - 0.05 * ease((p - 0.8) / 0.08));
  }

  dispose() {
    this.trash.forEach((t) => t.dispose());
  }
}
const UP = new THREE.Vector3(0, 1, 0);
