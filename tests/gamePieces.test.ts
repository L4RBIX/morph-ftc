import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { BALL_MM, PIECES, pieceAxes, type PieceKind } from "@/lib/gamePieces";
import { BALL_MM as physics } from "@/lib/physics";
import { PieceLibrary } from "@/three/gamePieces";
import { Kit, POLLEN_R, NECTAR_R } from "@/three/parts";
import { Balls } from "@/three/robot/Balls";

describe("BIOBUZZ game pieces", () => {
  it("uses manual nominals in Lab and the same envelope in mechanism units", () => {
    expect(physics).toBe(BALL_MM);
    expect(BALL_MM.pollen).toBeCloseTo(2.8 * 25.4, 9);
    expect(BALL_MM.nectar).toBeCloseTo(3.6 * 25.4, 9);
    expect(POLLEN_R * 200).toBeCloseTo(BALL_MM.pollen);
    expect(NECTAR_R * 200).toBeCloseTo(BALL_MM.nectar);
    expect(PIECES.nectarBlue.cadDiameterMm).toBe(91.948);
  });

  const cases = (Object.keys(PIECES) as PieceKind[]).flatMap((kind) =>
    (["mechanism", "robot"] as const).map((detail) => ({ kind, detail })),
  );
  it.each(cases)("builds $kind in $detail as a hollow shell with 26 clear through-holes", ({ kind, detail }) => {
    const pieces = new PieceLibrary(detail);
    const shape = pieces.geometry(kind);
    const { diameterMm, wallMm, holeMm } = PIECES[kind];
    const p = shape.getAttribute("position"), index = shape.getIndex()!;
    expect(pieces.geometry(kind)).toBe(shape);
    expect(index.count / 3).toBeLessThan(detail === "robot" ? 6500 : 13500);
    const directions = pieceAxes(kind).map((xyz) => new THREE.Vector3(...xyz));
    expect(directions).toHaveLength(26);
    const ray = new THREE.Raycaster();
    const body = new THREE.Mesh(shape, new THREE.MeshBasicMaterial());
    for (const d of directions) {
      ray.set(d.clone().multiplyScalar(1.1), d.clone().negate());
      ray.far = 1.1;
      expect(ray.intersectObject(body)).toHaveLength(0);
    }
    const v = new THREE.Vector3();
    let worst = 0, closest = Infinity;
    const verts = new Map<string, number>(), edges = new Map<number, number>();
    const weld: number[] = [];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const r = v.length() * 100;
      worst = Math.max(worst, Math.min(Math.abs(r - diameterMm / 2), Math.abs(r - diameterMm / 2 + wallMm)));
      const nearest = Math.max(...directions.map((d) => d.dot(v))) * 100;
      closest = Math.min(closest, Math.sqrt(r * r - nearest * nearest));
      const key = v.toArray().map((x) => Math.round(x * 1e6)).join(":");
      if (!verts.has(key)) verts.set(key, verts.size);
      weld.push(verts.get(key)!);
    }
    expect(worst).toBeLessThan(0.0001);
    expect(closest * 2).toBeCloseTo(holeMm, 4);
    for (let i = 0; i < index.count; i++) {
      const a = weld[index.getX(i)], b = weld[index.getX(i % 3 === 2 ? i - 2 : i + 1)];
      const key = Math.min(a, b) * verts.size + Math.max(a, b);
      edges.set(key, (edges.get(key) ?? 0) + 1);
    }
    // After welding split normals, every edge has two incident faces.
    expect([...edges.values()].filter((n) => n !== 2)).toHaveLength(0);
    expect(verts.size - edges.size + index.count / 3).toBe(4 - 2 * 26);
    body.material.dispose();
    shape.dispose();
  });

  it("shares the mechanism geometry, preserves diameters during robot fades and keeps DECODE separate", () => {
    const kit = new Kit();
    const [a, b] = [kit.ball(), kit.ball()].map((g) => g.children[0] as THREE.Mesh);
    expect(a.geometry).toBe(b.geometry);
    const robot = new Balls(["pollen", "pollen", "nectar", "purple", "green"]);
    const [p, p2, n, purple, green] = robot.root.children;
    robot.show(0, new THREE.Vector3(), 0.35);
    expect(p.scale.x).toBe(0.1);
    expect((p as THREE.Mesh).geometry).toBe((p2 as THREE.Mesh).geometry);
    expect((p as THREE.Mesh).geometry.name).toBe(PIECES.pollen.sku);
    expect((n as THREE.Mesh).geometry.name).toBe(PIECES.nectarBlue.sku);
    for (const artifact of [purple, green]) {
      const historic = (artifact.children[0] as THREE.Mesh<THREE.SphereGeometry>).geometry;
      expect(historic.parameters.radius).toBeCloseTo(0.635);
    }
    kit.dispose();
    robot.dispose();
  });
});
