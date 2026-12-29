import * as THREE from "three";
import socket from "./socket.json";
import { createFinishes, type Finish } from "./materials";
import { PieceLibrary } from "./gamePieces";
import { BALL_MM, type PieceKind } from "@/lib/gamePieces";
import type { Tune } from "./playhead";

/** Scoring element radii in scene units (1 unit = 100 mm). Manual section 9.8: 2.8 in. and 3.6 in. */
export const POLLEN_R = BALL_MM.pollen / 200;
export const NECTAR_R = BALL_MM.nectar / 200;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Smoothstep progress of `p` across [a, b]. */
export const seg = (p: number, a: number, b: number) => {
  const t = clamp01((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lin = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export type BallKind = PieceKind;
type XY = [number, number];

/** Builds machine parts and owns everything it allocates. Rotating parts spin about z. */
export class Kit {
  readonly m: Finish = createFinishes();
  private geos = new Set<THREE.BufferGeometry>();

  release(geo: THREE.BufferGeometry) {
    this.geos.delete(geo);
    geo.dispose();
  }

  private g<T extends THREE.BufferGeometry>(geo: T) {
    this.geos.add(geo);
    return geo;
  }

  mesh(geo: THREE.BufferGeometry, mat: THREE.Material) {
    return new THREE.Mesh(this.g(geo), mat);
  }

  box(w: number, h: number, d: number, mat: THREE.Material = this.m.frame) {
    return this.mesh(new THREE.BoxGeometry(w, h, d), mat);
  }

  /** Flat plate from an XY outline, extruded through z and centred on it. */
  plate(outline: XY[], depth = 0.04, mat: THREE.Material = this.m.frame, holes: [number, number, number][] = []) {
    const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
    for (const [x, y, r] of holes) s.holes.push(new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true));
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 20 });
    geo.translate(0, 0, -depth / 2);
    return this.mesh(geo, mat);
  }

  /** Round or hex bar along z. */
  bar(len: number, r = 0.04, mat: THREE.Material = this.m.brushed, sides = 6) {
    const geo = new THREE.CylinderGeometry(r, r, len, sides);
    geo.rotateX(Math.PI / 2);
    return this.mesh(geo, mat);
  }

  disc(r: number, w: number, mat: THREE.Material, bore = 0, holes = 0) {
    const s = new THREE.Shape().absarc(0, 0, r, 0, Math.PI * 2, false) as THREE.Shape;
    if (bore) s.holes.push(new THREE.Path().absarc(0, 0, bore, 0, Math.PI * 2, true));
    for (let i = 0; i < holes; i++) {
      const a = (i / holes) * Math.PI * 2;
      s.holes.push(new THREE.Path().absarc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.17, 0, Math.PI * 2, true));
    }
    const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 40 });
    geo.translate(0, 0, -w / 2);
    return this.mesh(geo, mat);
  }

  gear(r: number, teeth: number, w = 0.08, mat: THREE.Material = this.m.brass, bore = 0.05, windows = 5) {
    const pts: THREE.Vector2[] = [];
    const d = (Math.PI * r) / teeth / 1.6;
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      const s = (Math.PI * 2) / teeth;
      for (const [k, rr] of [[0, r - d], [0.18, r - d], [0.34, r + d * 0.7], [0.62, r + d * 0.7], [0.78, r - d]] as const)
        pts.push(new THREE.Vector2(Math.cos(a + s * k) * rr, Math.sin(a + s * k) * rr));
    }
    const shape = new THREE.Shape(pts);
    shape.holes.push(new THREE.Path().absarc(0, 0, bore, 0, Math.PI * 2, true));
    for (let i = 0; i < windows; i++) {
      const a = (i / windows) * Math.PI * 2;
      shape.holes.push(new THREE.Path().absarc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.17, 0, Math.PI * 2, true));
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false, curveSegments: 16 });
    geo.translate(0, 0, -w / 2);
    return this.mesh(geo, mat);
  }

  /** Large ring gear lying flat (axis y), for turrets. */
  ring(r: number, bore: number, teeth = 80) {
    const g = this.gear(r, teeth, 0.09, this.m.brass, bore, 0);
    g.geometry.rotateX(-Math.PI / 2);
    return g;
  }

  /** Compliant wheel: soft fins around a hub. */
  compliant(r: number, w = 0.24) {
    const group = new THREE.Group();
    const fins = 10;
    const s = new THREE.Shape();
    for (let i = 0; i <= fins * 8; i++) {
      const a = (i / (fins * 8)) * Math.PI * 2;
      const rr = r * (0.93 + 0.07 * Math.cos(a * fins));
      if (i) s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    for (let i = 0; i < fins; i++) {
      const a = ((i + 0.5) / fins) * Math.PI * 2;
      s.holes.push(new THREE.Path().absellipse(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.2, r * 0.095, 0, Math.PI * 2, true, a));
    }
    const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1, curveSegments: 10 });
    geo.translate(0, 0, -w / 2);
    group.add(this.mesh(geo, this.m.rubber), this.disc(r * 0.27, w + 0.05, this.m.brushed));
    return group;
  }

  /** Tread and spokes of a soft wheel. Every edge is short, so a dent bends the faces and never cuts across them. */
  private softShape(r: number, w: number) {
    const spokes = 10, wide = (Math.PI * 2) / spokes, bore = r * 0.27, lip = r - 0.012, steps = 5;
    const pos: number[] = [], index: number[] = [];
    const add = (x: number, y: number, z: number) => pos.push(x, y, z) / 3 - 1;
    const strip = (rows: number[][], closed: boolean) => {
      for (let j = 1; j < rows.length; j++) {
        const n = rows[j].length;
        for (let i = 0; i < (closed ? n : n - 1); i++) {
          const q = (i + 1) % n, [a, b] = [rows[j - 1], rows[j]];
          index.push(a[i], a[q], b[q], a[i], b[q], b[i]);
        }
      }
    };
    for (let k = 0; k < spokes; k++) {
      const mid = (k + 0.5) * wide, edge: XY[] = [];
      const polar = (q: number, a: number) => edge.push([Math.cos(a) * q, Math.sin(a) * q]);
      for (let i = 0; i < 10; i++) polar(lip, mid + wide * (i / 10 - 0.5));
      for (let i = 0; i < 6; i++) polar(mix(lip, bore, i / 6), mid + wide / 2);
      for (let i = 0; i < 4; i++) polar(bore, mid + wide * (0.5 - i / 4));
      for (let i = 0; i < 6; i++) polar(mix(bore, lip, i / 6), mid - wide / 2);
      // The slot between two spokes, long side across the radius.
      const [cx, cy] = [Math.cos(mid) * r * 0.62, Math.sin(mid) * r * 0.62];
      const slot = edge.map(([x, y]): XY => {
        const dx = x - cx, dy = y - cy, u = dx * Math.cos(mid) + dy * Math.sin(mid), v = -dx * Math.sin(mid) + dy * Math.cos(mid);
        const t = 1 / Math.hypot(u / (r * 0.2), v / (r * 0.095));
        return [cx + dx * t, cy + dy * t];
      });
      for (const s of [1, -1]) {
        const rows = Array.from({ length: steps + 1 }, (_, j) => edge.map(([x, y], i) => add(mix(x, slot[i][0], j / steps), mix(y, slot[i][1], j / steps), (s * w) / 2)));
        strip(s > 0 ? rows : rows.reverse(), true);
      }
      strip([w / 2, -w / 2].map((z) => slot.map(([x, y]) => add(x, y, z))), true);
    }
    // One closed tread around all spokes, with a small chamfer on both sides.
    strip(([[lip, -w / 2], [r, 0.012 - w / 2], [r, w / 2 - 0.012], [lip, w / 2]] as XY[]).map(([q, z]) => Array.from({ length: 120 }, (_, i) => add(Math.cos((i * Math.PI) / 60) * q, Math.sin((i * Math.PI) / 60) * q, z))), true);
    const geo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)).setIndex(index);
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * A compliant wheel whose tread gives way where the ball is. The spokes between rim and hub share the movement, the
   * hub stays round. Drawn from the ball's outline, not from a material model.
   */
  soft(r: number, w = 0.2) {
    const group = new THREE.Group();
    group.add(this.mesh(this.softShape(r, w), this.m.rubber), this.disc(r * 0.27, w + 0.05, this.m.brushed));
    const pos = (group.children[0] as THREE.Mesh).geometry.getAttribute("position") as THREE.BufferAttribute;
    const rest = Float32Array.from(pos.array);
    const hub = r * 0.3;
    let dented = false;
    /** `ball` is the centre and radius of what presses on the wheel, in the wheel's own turned axes. */
    const press = (ball: { x: number; y: number; r: number } | null) => {
      if (!ball && !dented) return;
      dented = !!ball;
      const far = ball ? Math.hypot(ball.x, ball.y) : 0, dir = ball ? Math.atan2(ball.y, ball.x) : 0;
      for (let i = 0; i < pos.count; i++) {
        const x = rest[i * 3], y = rest[i * 3 + 1];
        let k = 1;
        const q = Math.hypot(x, y);
        if (ball && q > hub) {
          const off = Math.atan2(y, x) - dir, side = far * Math.sin(off);
          // Where a ray from the hub first meets the ball.
          if (Math.cos(off) > 0 && Math.abs(side) < ball.r) {
            const meet = far * Math.cos(off) - Math.sqrt(ball.r * ball.r - side * side);
            const share = (q - hub) / (r - hub);
            if (meet < r) k = 1 - ((r - Math.max(meet, hub * 1.15)) * share) / q;
          }
        }
        pos.setXY(i, x * k, y * k);
      }
      pos.needsUpdate = true;
      (group.children[0] as THREE.Mesh).geometry.computeVertexNormals();
    };
    return { group, press };
  }

  /** Shaft along z carrying compliant wheels. */
  roller(len: number, r: number, at: number[], w = 0.24) {
    const group = new THREE.Group();
    group.add(this.bar(len));
    for (const z of at) {
      const c = this.compliant(r, w);
      c.position.z = z;
      group.add(c);
    }
    return group;
  }

  private screw?: THREE.BufferGeometry;
  private batches = new Set<THREE.InstancedMesh>();

  /** ENEL Socket M4x20. Coordinates mark the bearing surface under each head. */
  socketSet(positions: XYZ[], sign: 1 | -1 = 1) {
    this.screw ??= this.g(new THREE.BufferGeometry()
      .setAttribute("position", new THREE.Float32BufferAttribute(socket.position.map(x => x / 100000), 3))
      .setAttribute("normal", new THREE.Int8BufferAttribute(socket.normal, 3, true))
      .setIndex(socket.index));
    const batch = new THREE.InstancedMesh(this.screw, this.m.gunmetal, positions.length);
    const matrix = new THREE.Matrix4().makeRotationY(sign < 0 ? Math.PI : 0);
    positions.forEach(([x, y, z], i) => batch.setMatrixAt(i, matrix.setPosition(x, y, z)));
    this.batches.add(batch);
    return batch;
  }

  flywheel(r: number, w: number) {
    const group = new THREE.Group();
    group.add(this.disc(r, w, this.m.rubber));
    for (const s of [-1, 1]) {
      const d = this.disc(r * 0.86, 0.07, this.m.brushed, 0, 6);
      d.position.z = s * (w / 2 + 0.035);
      if (r >= 0.32) {
        const face = w / 2 + 0.082;
        const collar = this.bar(0.05, r * 0.22, this.m.gunmetal, 32);
        collar.position.z = s * (face + 0.025);
        group.add(collar, this.socketSet(Array.from({length: 3}, (_, i): XYZ => {
          const a = i * Math.PI * 2 / 3 + Math.PI / 6;
          return [r * 0.386 * Math.cos(a), r * 0.386 * Math.sin(a), s * face];
        }), s > 0 ? 1 : -1));
      }
      group.add(d);
    }
    return group;
  }

  /** Gearmotor along z, output shaft towards +z. */
  motor(len = 0.95, r = 0.185) {
    const g = new THREE.Group();
    const cyl = (l: number, rr: number, z: number, mat: THREE.Material) => {
      const c = this.bar(l, rr, mat, 36);
      c.position.z = z;
      g.add(c);
    };
    cyl(len * 0.55, r, -len * 0.42, this.m.housing);
    cyl(len * 0.34, r * 1.01, len * 0.03, this.m.brushed);
    cyl(len * 0.08, r * 1.04, len * 0.24, this.m.gunmetal);
    cyl(len * 0.08, r * 0.92, -len * 0.73, this.m.housing);
    // Bearing boss, output shaft and the four gearbox through screws.
    const face = len * 0.28;
    cyl(0.24, 0.035, face + 0.12, this.m.brushed);
    cyl(0.036, r * 0.44, face + 0.018, this.m.brushed);
    cyl(0.012, r * 0.32, face + 0.038, this.m.housing);
    if (r >= 0.15 && len >= 0.6) {
      const d = r * 0.75;
      g.add(this.socketSet([[d, 0, face], [-d, 0, face], [0, d, face], [0, -d, face]]));
    }
    return g;
  }

  servo() {
    const g = new THREE.Group();
    const horn = this.bar(0.06, 0.09, this.m.brass, 24);
    horn.position.set(0.1, 0, 0.16);
    g.add(this.box(0.4, 0.2, 0.36, this.m.housing), this.box(0.55, 0.2, 0.04, this.m.housing), horn);
    return g;
  }

  /** Camera with a translucent field-of-view wedge pointing +x. */
  camera(range = 2.4, half = 0.42) {
    const g = new THREE.Group();
    const lens = this.bar(0.08, 0.09, this.m.lens, 28);
    lens.rotation.y = Math.PI / 2;
    lens.position.x = 0.14;
    const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(range, -range * half), new THREE.Vector2(range, range * half)]);
    const cone = this.mesh(new THREE.ShapeGeometry(s), this.m.signal);
    cone.rotation.x = -Math.PI / 2;
    cone.position.x = 0.18;
    cone.name = "fov";
    cone.userData.loose = true;
    g.add(this.box(0.22, 0.24, 0.42, this.m.housing), lens, cone);
    return g;
  }

  private pieces = new PieceLibrary();

  ball(kind: BallKind = "pollen") {
    const g = new THREE.Group();
    g.add(this.mesh(this.pieces.geometry(kind), this.m[kind]));
    return g;
  }

  /** Mecanum wheel, axis z. `hand` sets the roller diagonal. */
  mecanum(hand: 1 | -1, r = 0.52, w = 0.4) {
    const g = new THREE.Group();
    const n = 9;
    const geo = this.g(new THREE.CapsuleGeometry(0.105, w * 0.78, 6, 14));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const hold = new THREE.Group();
      hold.rotation.z = a;
      const roll = new THREE.Mesh(geo, this.m.rubber);
      roll.position.x = r - 0.115;
      roll.rotation.x = Math.PI / 2 + (hand * Math.PI) / 4;
      hold.add(roll);
      g.add(hold);
    }
    for (const s of [-1, 1]) {
      const d = this.disc(r * 0.72, 0.03, this.m.gunmetal, 0.08, 6);
      d.position.z = (s * w) / 2;
      g.add(d);
    }
    g.add(this.bar(w + 0.1, 0.09, this.m.brass, 24));
    return g;
  }

  /** Solid-tread traction wheel, axis z. */
  traction(r = 0.52, w = 0.3) {
    const g = new THREE.Group();
    g.add(this.disc(r, w, this.m.rubber));
    for (const s of [-1, 1]) {
      const d = this.disc(r * 0.8, 0.02, this.m.gunmetal, 0.08, 6);
      d.position.z = s * (w / 2 + 0.015);
      g.add(d);
    }
    g.add(this.bar(w + 0.14, 0.08, this.m.brass, 24));
    return g;
  }

  /** Flat arrow in the xz plane pointing +x, unit length. */
  arrow(mat: THREE.Material = this.m.signal) {
    const s = new THREE.Shape(
      ([[0, -0.03], [0.76, -0.03], [0.76, -0.1], [1, 0], [0.76, 0.1], [0.76, 0.03], [0, 0.03]] as XY[]).map(([x, y]) => new THREE.Vector2(x, y)),
    );
    const a = this.mesh(new THREE.ShapeGeometry(s), mat);
    a.geometry.rotateX(-Math.PI / 2);
    return a;
  }

  dispose() {
    this.batches.forEach(batch => batch.dispose());
    this.geos.forEach((g) => g.dispose());
    Object.values(this.m).forEach((m) => m.dispose());
  }
}

/** A named, explodable piece of a mechanism. */
export type Part = { id: string; node: THREE.Object3D; explode: THREE.Vector3; home: THREE.Vector3; anchor: THREE.Vector3 };

export type MechanismView = { camera: [number, number, number]; target: [number, number, number] };

/** Base class: subclasses add parts in the constructor and pose them in `animate`. */
export abstract class Mechanism {
  readonly kit = new Kit();
  readonly root = new THREE.Group();
  readonly parts: Part[] = [];
  /** Near-side covers that fade out for the cutaway view. */
  protected covers: THREE.Mesh[] = [];
  private coverMat: THREE.MeshPhysicalMaterial | null = null;
  view: MechanismView = { camera: [6.2, 3.8, 7.6], target: [0, 1.35, 0] };

  protected part(id: string, node: THREE.Object3D, at: XYZ, explode: XYZ, anchor: XYZ = [0, 0, 0], parent: THREE.Object3D = this.root) {
    node.position.set(...at);
    parent.add(node);
    this.parts.push({ id, node, explode: new THREE.Vector3(...explode), home: new THREE.Vector3(...at), anchor: new THREE.Vector3(...anchor) });
    return node;
  }

  protected cover(mesh: THREE.Mesh) {
    this.coverMat ??= (mesh.material as THREE.MeshPhysicalMaterial).clone();
    mesh.material = this.coverMat;
    this.covers.push(mesh);
    return mesh;
  }

  /** Pose for cycle progress p in [0, 1]. */
  protected abstract animate(p: number): void;

  /** What the visitor has set. A mechanism reads the names it knows and keeps its own starting values for the rest. */
  protected tune: Tune = {};

  update(p: number, explode: number, cutaway: number, tune: Tune = {}) {
    this.tune = tune;
    for (const a of this.parts) a.node.position.copy(a.home);
    this.animate(clamp01(p));
    for (const a of this.parts) a.node.position.addScaledVector(a.explode, explode);
    if (this.coverMat) {
      const m = this.coverMat;
      m.opacity = 1 - 0.88 * cutaway;
      const clear = cutaway > 0.01;
      if (m.transparent !== clear) {
        m.transparent = clear;
        m.depthWrite = !clear;
        m.needsUpdate = true;
      }
    }
  }

  private highlighted = "";
  private marked = new Map<THREE.Mesh, THREE.Material>();
  private accent = new Map<THREE.MeshStandardMaterial, THREE.MeshStandardMaterial>();

  /** Replace only the chosen part's finish. Never tint a shared material in place. */
  inspect(id = "", panelOff = false) {
    for (const panel of this.covers) panel.visible = !panelOff;
    if (id === this.highlighted) return;
    this.highlighted = id;
    for (const [mesh, original] of this.marked) mesh.material = original;
    this.marked.clear();
    if (!id) return;
    const node = this.parts.find(p => p.id === id)?.node;
    node?.traverse(o => {
      if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.MeshStandardMaterial)
        || this.covers.includes(o) || [this.kit.m.pollen, this.kit.m.nectarRed, this.kit.m.nectarBlue].includes(o.material as THREE.MeshPhysicalMaterial)) return;
      const original = o.material;
      let warm = this.accent.get(original);
      if (!warm) {
        warm = original.clone();
        warm.color.set("#edbc5a");
        warm.emissive.set("#6d4007");
        this.accent.set(original, warm);
      }
      this.marked.set(o, original);
      o.material = warm;
    });
  }

  anchor = (id: string, out: THREE.Vector3) => {
    const part = this.parts.find((x) => x.id === id);
    if (!part || !part.node.visible) return false;
    out.copy(part.anchor);
    part.node.localToWorld(out);
    return true;
  };

  dispose() {
    this.accent.forEach(m => m.dispose());
    this.kit.dispose();
    this.coverMat?.dispose();
  }
}
export type XYZ = [number, number, number];
