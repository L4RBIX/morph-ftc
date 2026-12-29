import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Kit } from "../parts";

// Generic workshop profiles. All dimensions are illustrative, 1 unit = 100 mm.
type Point = [number, number];
export type Bore = [number, number, number];
const circle = 2 * Math.PI;
export function at<T extends THREE.Object3D>(parent: THREE.Object3D, node: T, x: number, y: number, z: number) {
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

/** Collect only rigid, co-moving pieces into one draw per finish. No moving shaft is baked into its support. */
export function rigid(k: Kit, g: THREE.Group) {
  const bolts = g.children.filter((o) => o instanceof THREE.InstancedMesh);
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const spent = new Set<THREE.BufferGeometry>();
  g.updateMatrixWorld(true);
  const inverse = g.matrixWorld.clone().invert();
  g.traverse((part) => {
    if (!(part instanceof THREE.Mesh) || part instanceof THREE.InstancedMesh) return;
    const geo = part.geometry as THREE.BufferGeometry;
    const item = geo.index ? geo.toNonIndexed() : geo.clone();
    item.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, part.matrixWorld));
    const batch = batches.get(part.material) ?? [];
    batches.set(part.material, batch);
    batch.push(item);
    spent.add(geo);
  });
  g.clear();
  for (const geo of spent) k.release(geo);
  for (const bolt of bolts) g.add(bolt);
  for (const [mat, batch] of batches) {
    const joined = mergeGeometries(batch);
    g.add(k.mesh(joined, mat));
    for (const geo of batch) geo.dispose();
  }
  return g;
}

function rounded<T extends THREE.Path>(path: T, points: Point[], radius: number) {
  const v = points.map(([x, y]) => new THREE.Vector2(x, y));
  for (let i = 0; i < v.length; i++) {
    const a = v[(i - 1 + v.length) % v.length], b = v[i], c = v[(i + 1) % v.length];
    const from = b.clone().lerp(a, Math.min(radius / a.distanceTo(b), 0.45));
    const to = b.clone().lerp(c, Math.min(radius / c.distanceTo(b), 0.45));
    path[i ? "lineTo" : "moveTo"](from.x, from.y);
    path.quadraticCurveTo(b.x, b.y, to.x, to.y);
  }
  path.closePath();
  return path;
}

/** Profile-cut side plate with a relieved web. The viewer can see through the machining. */
export function plate(k: Kit, outline: Point[], windows: Point[][], holes: Bore[] = [], depth = 0.045, finish: THREE.Material = k.m.frame) {
  const path = rounded(new THREE.Shape(), outline, 0.06);
  for (const loop of windows) path.holes.push(rounded(new THREE.Path(), loop, 0.085));
  for (const [x, y, r] of holes) path.holes.push(new THREE.Path().absarc(x, y, r, 0, circle, true));
  const geo = new THREE.ExtrudeGeometry(path, { depth, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.005, bevelSegments: 1, curveSegments: 5 });
  geo.translate(0, 0, -depth / 2);
  return k.mesh(geo, finish);
}

/** Turned washer with a thin bright chamfer. */
function ring(k: Kit, outer: number, inner: number, depth: number, material: THREE.Material, sides = 24) {
  const h = depth / 2, bevel = Math.min(0.006, h / 2, (outer - inner) / 3);
  const path = [[inner, -h], [outer - bevel, -h], [outer, -h + bevel], [outer, h - bevel], [outer - bevel, h], [inner, h], [inner, -h]];
  return k.mesh(new THREE.LatheGeometry(path.map(([x, y]) => new THREE.Vector2(x, y)), sides).rotateX(Math.PI / 2), material);
}

export function fasten(k: Kit, g: THREE.Group, x: number, y: number, z: number, face = 1) {
  const washer = at(g, ring(k, 0.052, 0.022, 0.012, k.m.brushed, 12), x, y, z + face * 0.006);
  const cap = at(g, k.bar(0.036, 0.037, k.m.gunmetal, 12), x, y, washer.position.z + face * 0.02);
  at(g, k.bar(0.002, 0.02, k.m.frame), x, y, cap.position.z + face * 0.018);
}

export function bearing(k: Kit, g: THREE.Group, x: number, y: number, z: number) {
  const s = Math.sign(z);
  at(g, ring(k, 0.137, 0.103, 0.073, k.m.brushed), x, y, z);
  at(g, ring(k, 0.104, 0.069, 0.06, k.m.rubber), x, y, z);
  at(g, ring(k, 0.07, 0.04, 0.086, k.m.brushed), x, y, z);
  at(g, ring(k, 0.083, 0.04, 0.045, k.m.brass), x, y, z + s * 0.065);
}

export function land(k: Kit, g: THREE.Group, z: number, bolts: Point[], y = 0) {
  for (const [x, h] of bolts) fasten(k, g, x, y + h, z + Math.sign(z) * 0.028, Math.sign(z));
}

/** Two slotted rails, bolted to the cheeks. The through slots are fixture mounting points. */
export function base(k: Kit, z: number, width = 2.9, y = 0) {
  const g = new THREE.Group(), half = width / 2;
  const rail = plate(k, [[-half,-0.15],[half,-0.15],[half,0.15],[-half,0.15]], [-1, 1].map((s) =>
    [[s * (half - 0.51),-0.05],[s * (half - 0.12),-0.05],[s * (half - 0.12),0.05],[s * (half - 0.51),0.05]]),
  [], 0.063, k.m.gunmetal);
  rail.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) {
    at(g, rail.clone(), 0, y + 0.037, s * (z + 0.095));
    at(g, k.box(width - 0.06, 0.12, 0.052, k.m.frame), 0, y + 0.129, s * (z + 0.055));
    at(g, k.box(width - 0.07, 0.015, 0.02, k.m.brushed), 0, y + 0.179, s * (z + 0.082));
  }
  for (const x of [-0.77, 0.77]) at(g, k.bar(z * 2, 0.049, k.m.brushed, 16), x, y + 0.12, 0);
  return rigid(k, g);
}

/** Direct drive with an output flange and a rear cap. The small annular gap exposes the coupler. */
export function drive(k: Kit, length = 0.9) {
  return k.motor(length, 0.185);
}

/** Weighted cheeks, a lightened web, a clamped hub and a continuous rubber running surface. */
export function rotor(k: Kit, r: number) {
  const g = new THREE.Group();
  at(g, ring(k, r, r * 0.79, 0.48, k.m.rubber, 64), 0, 0, 0);
  at(g, ring(k, r * 0.805, r * 0.72, 0.48, k.m.gunmetal, 48), 0, 0, 0);
  const face = k.disc(r * 0.82, 0.042, k.m.brushed, 0.084, 6);
  for (const s of [-1, 1]) {
    at(g, face.clone(), 0, 0, s * 0.264);
    at(g, ring(k, r * 0.345, 0.04, 0.046, k.m.brass), 0, 0, s * 0.314);
    // Six ENEL screws clamp the weighted cheek to the annular carrier.
    g.add(k.socketSet(Array.from({length: 6}, (_, i): [number, number, number] => {
      const a = (i + 0.5) * circle / 6;
      return [Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76, s * 0.297];
    }), s > 0 ? 1 : -1));
  }
  at(g, ring(k, 0.091, 0.04, 0.59, k.m.gunmetal), 0, 0, 0);
  return rigid(k, g);
}


/** A triangulated pedestal for a deck at 38 degrees. */
export function support(k: Kit, z: number) {
  const g = new THREE.Group();
  at(g, plate(k, [[-1.27,0.075],[0.47,0.075],[0.49,1.24],[0.32,1.43],[-0.99,0.79]],
    [[[-1.06,0.25],[-0.27,0.25],[-0.85,0.66]], [[-0.08,0.25],[0.34,0.25],[0.34,1.21],[-0.71,0.73]]]),
  0, 0, z);
  land(k, g, z, [[-0.91,0.66],[0.41,1.27],[0.39,0.18],[-1.12,0.18]]);
  return g;
}
