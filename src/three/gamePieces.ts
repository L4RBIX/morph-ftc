import * as THREE from "three";
import { PIECES, pieceAxes, type PieceKind } from "@/lib/gamePieces";

export function pieceMaterial(kind: PieceKind) {
  return new THREE.MeshPhysicalMaterial({
    color: PIECES[kind].color,
    roughness: 0.45, metalness: 0, clearcoat: 0.14, clearcoatRoughness: 0.38,
    vertexColors: true,
  });
}

/** Clip the tangent plane to the sector nearest this bore, then project back to
 * the sphere. Neighbouring cells share the same great-circle edge. */
function sector(axis: THREE.Vector3, axes: THREE.Vector3[]) {
  const u = new THREE.Vector3().crossVectors(axis, Math.abs(axis.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize();
  const v = new THREE.Vector3().crossVectors(axis, u);
  let polygon = [[-2, -2], [2, -2], [2, 2], [-2, 2]].map(([x, y]) => axis.clone().addScaledVector(u, x).addScaledVector(v, y));
  for (const other of axes) {
    if (other === axis) continue;
    const plane = axis.clone().sub(other);
    const clipped: THREE.Vector3[] = [];
    polygon.forEach((a, i) => {
      const b = polygon[(i + 1) % polygon.length];
      const da = plane.dot(a), db = plane.dot(b);
      if (da >= 0) clipped.push(a);
      if ((da >= 0) !== (db >= 0)) clipped.push(a.clone().lerp(b, da / (da - db)));
    });
    polygon = clipped;
  }
  return polygon.map((a) => a.normalize()).filter((a, i) => a.distanceToSquared(polygon[(i + 1) % polygon.length]) > 1e-14);
}

/** Independent parametric teaching model. Radii in scene units (100 mm).
 * Two spherical skins and radial cylindrical bores, no decals or backing discs.
 * A low irradiance tint on the inside simulates occlusion under studio light. */
function shell(kind: PieceKind, distant: boolean) {
  const spec = PIECES[kind];
  const outer = spec.diameterMm / 200, inner = outer - spec.wallMm / 100, bore = spec.holeMm / 200;
  const axes = pieceAxes(kind).map((xyz) => new THREE.Vector3(...xyz));
  const position: number[] = [], normal: number[] = [], colors: number[] = [], indices: number[] = [];
  const vertex = (p: THREE.Vector3, n: THREE.Vector3, occlusion: number) => {
    position.push(p.x, p.y, p.z);
    normal.push(n.x, n.y, n.z);
    colors.push(occlusion, occlusion, occlusion);
    return position.length / 3 - 1;
  };
  const bridge = (from: number[], to: number[]) => {
    from.forEach((a, i) => {
      const j = (i + 1) % from.length;
      indices.push(a, from[j], to[j], a, to[j], to[i]);
    });
  };
  for (const axis of axes) {
    const poly = sector(axis, axes);
    const edge = poly.flatMap((a, i) => {
      const b = poly[(i + 1) % poly.length];
      const count = Math.ceil(a.angleTo(b) / (distant ? 0.14 : 0.093));
      return Array.from({ length: count }, (_, k) => a.clone().lerp(b, k / count).normalize());
    });
    const radial = edge.map((a) => a.clone().addScaledVector(axis, -a.dot(axis)).normalize());
    for (const radius of [outer, inner]) {
      const outside = radius === outer;
      const rim = radial.map((r) => axis.clone().multiplyScalar(Math.sqrt(radius ** 2 - bore ** 2)).addScaledVector(r, bore));
      const steps = distant ? 2 : outside ? 4 : 3;
      let row: number[] = [];
      for (let i = 0; i <= steps; i++) {
        const next = edge.map((e, k) => {
          const n = e.clone().multiplyScalar(radius).lerp(rim[k], i / steps).normalize();
          return vertex(n.clone().multiplyScalar(radius), outside ? n : n.negate(), outside ? 1 : 0.16);
        });
        if (i) {
          if (outside) bridge(row, next);
          else bridge(next, row);
        }
        row = next;
      }
    }
    const wall = (radius: number, tint: number) => radial.map((r) => {
      const p = axis.clone().multiplyScalar(Math.sqrt(radius ** 2 - bore ** 2)).addScaledVector(r, bore);
      return vertex(p, r.clone().negate(), tint);
    });
    bridge(wall(outer, 0.85), wall(inner, 0.28));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), outer);
  geo.name = spec.sku;
  return geo;
}

/** One shared geometry per variant per viewer. The owning viewer disposes it. */
export class PieceLibrary {
  private shapes = new Map<PieceKind, THREE.BufferGeometry>();

  readonly detail: "mechanism" | "robot";

  constructor(detail: PieceLibrary["detail"] = "mechanism") {
    this.detail = detail;
  }

  geometry(kind: PieceKind) {
    const cached = this.shapes.get(kind);
    if (cached) return cached;
    const geometry = shell(kind, this.detail === "robot");
    this.shapes.set(kind, geometry);
    return geometry;
  }
}
