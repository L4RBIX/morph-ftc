import * as THREE from "three";
import { CLAY, CUT, NO_CUT, robotMaterial, type RobotMaterial, type SharedUniforms } from "./material";

/** 1 scene unit = 100 mm. Models are stored in metres. */
export const SCALE = 10;
export type Tone = "dark" | "light";
export type Axis = "side" | "up" | "front";

type Extras = { group?: string; spin?: Axis; hinge?: Axis; explode?: [number, number, number]; slide?: number };
type Node = { name: string; o: THREE.Object3D; group: string; axis: Axis; home: THREE.Vector3; explode: THREE.Vector3; top: boolean; mat: RobotMaterial | null; box: THREE.Box3; whole: boolean; swings: boolean; parent: Node | null; free: number };

/** Robot frame: x to the front, y up, z to the right. A positive turn about "side" rolls forward. */
const TURN: Record<Axis, (o: THREE.Object3D, a: number) => void> = {
  side: (o, a) => (o.rotation.z = -a),
  up: (o, a) => (o.rotation.y = a),
  front: (o, a) => (o.rotation.x = a),
};

const ZERO = new THREE.Vector3();
const { smoothstep } = THREE.MathUtils;
const rest = new THREE.Box3();
const toBody = new THREE.Matrix4();
const spot = new THREE.Vector3();

/** What a motion may do to the robot. Everything it does not mention stays as drawn in the CAD. */
export type Hands = {
  /** Turn a mechanism about its own axis, radians. */
  turn: (node: string, angle: number) => void;
  /** Raise a lift stage, metres. */
  raise: (node: string, metres: number) => void;
  /** Shift a mechanism, millimetres front / left / up. */
  shift: (node: string, front: number, left: number, up: number) => void;
  /** Turn the whole robot on the spot, radians to the left. */
  face: (angle: number) => void;
};

export class RobotRig {
  readonly root = new THREE.Group();
  /** Everything that moves with the floor contact: the body and whatever rides on it. */
  readonly body = new THREE.Group();
  readonly nodes = new Map<string, Node>();
  readonly lift: number;
  /** Robot edge on the left, metres: where the section plane starts. */
  readonly halfWidth: number;
  private shared: SharedUniforms;
  private off = new Map<string, THREE.Vector3>();
  private hands: Hands;
  settling = false;
  /** For a second pass over a motion that should not move anything. */
  readonly still: Hands = { turn: () => {}, raise: () => {}, shift: () => {}, face: () => {} };

  /** `whole`: mechanisms the section plane leaves alone, as drawings do with shafts and wheels. */
  constructor(source: THREE.Group, tone: Tone, whole: readonly string[] = []) {
    const model = source.clone(true);
    this.lift = (source.userData.explodeLift as number) ?? 0.1;
    this.shared = {
      uApart: { value: 0 },
      uClayColor: { value: new THREE.Color(CLAY[tone]) },
      uCut: { value: NO_CUT },
      uCutColor: { value: new THREE.Color(CUT[tone]) },
      uHatch: { value: 9 },
      uBody: { value: new THREE.Matrix4() },
      uFill: { value: 0 },
    };
    const box = new THREE.Box3();
    model.updateMatrixWorld(true);
    model.traverse((o) => {
      const x = o.userData as Extras;
      if (!x.group) return;
      const mesh = o.children.find((c) => c instanceof THREE.Mesh) as THREE.Mesh | undefined;
      const node: Node = {
        name: o.name,
        o,
        group: x.group,
        axis: x.spin ?? x.hinge ?? "side",
        home: o.position.clone(),
        explode: new THREE.Vector3(...(x.explode ?? [0, 0, 0])),
        top: !(o.parent?.userData as Extras)?.group,
        mat: null,
        box: new THREE.Box3(),
        whole: whole.includes(o.name),
        swings: !!x.hinge && x.hinge !== "up",
        parent: this.nodes.get(o.parent?.name ?? "") ?? null,
        free: 0,
      };
      if (mesh) {
        node.mat = robotMaterial(node.whole ? { ...this.shared, uCut: { value: NO_CUT } } : this.shared);
        mesh.material = node.mat;
        // Bounds in the node's own frame, so they stay valid while it moves.
        node.box.copy(box.setFromObject(mesh)).translate(o.getWorldPosition(new THREE.Vector3()).negate());
      }
      this.nodes.set(o.name, node);
    });
    this.body.add(model);
    this.root.add(this.body);
    this.halfWidth = -box.setFromObject(model).min.z + 0.002;
    this.root.scale.setScalar(SCALE);
    this.hands = {
      turn: (name, a) => {
        const n = this.nodes.get(name);
        if (!n) return;
        TURN[n.axis](n.o, a);
        if (n.swings) n.free = smoothstep(Math.abs(a), 0.1, 0.8);
      },
      raise: (name, m) => {
        this.off.set(name, new THREE.Vector3(0, m, 0));
        const n = this.nodes.get(name);
        if (n) n.free = smoothstep(m, 0.01, 0.12);
      },
      shift: (name, f, l, u) => {
        this.off.set(name, new THREE.Vector3(f, u, -l).multiplyScalar(0.001));
      },
      face: (a) => {
        this.body.rotation.y = a;
      },
    };
  }

  groups() {
    return [...new Set([...this.nodes.values()].map((n) => n.group))];
  }

  /**
   * explode 0..1, focus = groups shown in full finish (null = all), open 0..1 moves the section plane in from the left
   * until it stands `cut` metres from the middle. `move` poses the mechanisms for the current moment of the cycle.
   * With `covers`, the plane only clears those parts away; once it has arrived they are gone and nothing is left cut.
   */
  apply(explode: number, focus: readonly string[] | null, cut: number, open: number, move: (h: Hands) => void, instant = false, covers: readonly string[] | null = null) {
    this.off.clear();
    this.body.position.set(0, 0, 0);
    this.body.rotation.y = 0;
    move(this.hands);
    // Light also comes in through an open side.
    this.shared.uApart.value = Math.max(smoothstep(explode, 0, 0.35), 0.5 * open);
    // Taken apart, everything can be seen anyway: the plane leaves as the parts travel.
    const cleared = !!covers && open > 0.999 && explode < 0.001;
    const slicing = open > 0.001 && explode < 0.999 && !cleared;
    this.shared.uCut.value = slicing ? THREE.MathUtils.lerp(this.halfWidth, cut, open * (1 - explode)) : NO_CUT;
    if (slicing) {
      this.body.updateWorldMatrix(true, false);
      this.shared.uBody.value.copy(this.body.matrixWorld).invert();
    }
    const side = slicing ? THREE.DoubleSide : THREE.FrontSide;
    this.settling = false;
    for (const n of this.nodes.values()) {
      n.o.visible = !(cleared && covers.includes(n.name));
      n.o.position.copy(n.home).addScaledVector(n.explode, explode);
      if (n.top) n.o.position.y += this.lift * explode;
      const off = this.off.get(n.name);
      if (off) n.o.position.add(off);
      if (!n.mat) continue;
      const u = n.mat.uniforms;
      let free = 0;
      for (let k: Node | null = n; k; k = k.parent) free = Math.max(free, k.free);
      u.uFree.value = free;
      const want = focus && !focus.includes(n.group) ? 1 : 0;
      if (u.uClay.value !== want) {
        u.uClay.value = instant ? want : THREE.MathUtils.lerp(u.uClay.value, want, 0.16);
        if (Math.abs(u.uClay.value - want) < 0.01) u.uClay.value = want;
        else this.settling = true;
      }
      if (n.mat.side !== side) {
        n.mat.side = side;
        n.mat.needsUpdate = true;
      }
    }
  }

  /** Hatch lines keep the same width on every screen. */
  hatch(dpr: number) {
    this.shared.uHatch.value = 9 * dpr;
  }

  fill(light: number) {
    this.shared.uFill.value = light;
  }

  tone(t: Tone) {
    this.shared.uClayColor.value.set(CLAY[t]);
    this.shared.uCutColor.value.set(CUT[t]);
  }

  /** World-space bounds of some groups (or everything) in the current pose. */
  bounds(groups: readonly string[] | null, out = new THREE.Box3()) {
    out.makeEmpty();
    const b = new THREE.Box3();
    this.root.updateWorldMatrix(true, true);
    for (const n of this.nodes.values()) if ((!groups || groups.includes(n.group)) && !n.box.isEmpty()) out.union(b.copy(n.box).applyMatrix4(n.o.matrixWorld));
    return out;
  }

  /** Bounds the robot will have once it has come to rest, assembled or apart. */
  target(groups: readonly string[] | null, apart: boolean, out = new THREE.Box3()) {
    const now = [...this.nodes.values()].map((n) => n.o.position.clone());
    for (const n of this.nodes.values()) {
      n.o.position.copy(n.home).addScaledVector(n.explode, apart ? 1 : 0);
      if (n.top && apart) n.o.position.y += this.lift;
    }
    this.bounds(groups, out);
    let i = 0;
    for (const n of this.nodes.values()) n.o.position.copy(now[i++]);
    this.root.updateWorldMatrix(true, true);
    return out;
  }

  /** Where a number is pinned: the middle of a node, in world space. If the section plane has taken that node away, the biggest part of the same mechanism still standing takes the pin. */
  anchor(name: string, out: THREE.Vector3) {
    const n = this.nodes.get(name);
    if (!n || !n.o.visible) return false;
    if (n.whole || this.shared.uCut.value === NO_CUT || n.box.isEmpty()) {
      if (n.box.isEmpty()) out.set(0, 0, 0);
      else n.box.getCenter(out);
      n.o.localToWorld(out);
      return true;
    }
    this.body.updateWorldMatrix(true, false);
    if (this.remains(n, out)) return true;
    let best = 0;
    for (const m of this.nodes.values()) {
      if (m === n || m.group !== n.group || !m.o.visible || m.box.isEmpty()) continue;
      const size = this.remains(m, spot);
      if (size > best) {
        best = size;
        out.copy(spot);
      }
    }
    return best > 0;
  }

  /** Middle of the piece of a node the section plane leaves, in world space, and how large that piece is. 0: nothing left. */
  private remains(n: Node, out: THREE.Vector3) {
    n.o.updateWorldMatrix(true, false);
    rest.copy(n.box).applyMatrix4(toBody.copy(this.body.matrixWorld).invert().multiply(n.o.matrixWorld));
    // Left of the robot is negative z here.
    if (!n.whole) rest.min.z = Math.max(rest.min.z, -this.shared.uCut.value);
    if (rest.min.z >= rest.max.z) return 0;
    const size = rest.getSize(out).length();
    this.body.localToWorld(rest.getCenter(out));
    return size;
  }

  /** Where a mechanism sits in the resting robot, metres. */
  rest(name: string) {
    const n = this.nodes.get(name);
    return n ? this.pivot(n).clone() : new THREE.Vector3();
  }

  spin(name: string, angle: number) {
    this.hands.turn(name, angle);
  }

  /** Carries a point given in the resting robot (mm: front, left, up) along with a mechanism, in body space. */
  carry(name: string | undefined, front: number, left: number, up: number, out: THREE.Vector3) {
    out.set(front, up, -left).multiplyScalar(0.001);
    const n = name ? this.nodes.get(name) : undefined;
    // Every moving parent is a plain turn or shift about its own pivot, so walk up the chain.
    for (let o: THREE.Object3D | null = n?.o ?? null; o && o !== this.body; o = o.parent) {
      const k = this.nodes.get(o.name);
      if (!k) continue;
      out.sub(this.pivot(k)).applyQuaternion(o.quaternion).add(this.pivot(k)).add(o.position).sub(k.home);
    }
    return out.applyQuaternion(this.body.quaternion).add(this.body.position);
  }

  private pivots = new Map<string, THREE.Vector3>();
  /** Where the node's origin sits in the resting robot. */
  private pivot(n: Node) {
    let v = this.pivots.get(n.name);
    if (!v) {
      v = n.home.clone();
      for (let o = n.o.parent; o && o !== this.body; o = o.parent) v.add(this.nodes.get(o.name)?.home ?? ZERO);
      this.pivots.set(n.name, v);
    }
    return v;
  }

  dispose() {
    for (const n of this.nodes.values()) n.mat?.dispose();
  }
}
