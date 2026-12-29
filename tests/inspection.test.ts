import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { ARCHITECTURES } from "@/content/architectures";
import { inspectionBench } from "@/content/inspection";
import { UI } from "@/content/ui";
import { BALL_MM, PIECES } from "@/lib/gamePieces";
import { loadMechanism } from "@/three/mechanisms";

const benches = ARCHITECTURES.map((a) => a.id).filter(inspectionBench);
const meshes = (root: THREE.Object3D) => {
  const all: THREE.Mesh[] = [];
  root.traverse((o) => void (o instanceof THREE.Mesh && all.push(o)));
  return all;
};

describe("teaching benches", () => {
  it("covers the eight reworked mechanisms, each with both stills", () => {
    expect(benches).toHaveLength(8);
    for (const id of benches) for (const dir of ["posters", "posters/index"]) expect(existsSync(`public/${dir}/${id}.webp`), `${dir}/${id}`).toBe(true);
  });

  it.each(benches)("%s: every named part exists, lights up and goes back to its own finish", async (id) => {
    const m = await loadMechanism[id]();
    m.update(0.5, 0, 1);
    const before = meshes(m.root).map((x) => x.material);
    const out = new THREE.Vector3();
    for (const { id: part } of ARCHITECTURES.find((a) => a.id === id)!.parts) {
      expect(m.anchor(part, out), `${id} has no part ${part}`).toBe(true);
      m.inspect(part);
      expect(meshes(m.root).some((x, i) => x.material !== before[i]), `${part} does not light up`).toBe(true);
      m.inspect("");
      expect(meshes(m.root).every((x, i) => x.material === before[i])).toBe(true);
    }
    m.dispose();
  });

  it.each(benches)("%s: the open view shows more than the closed one", async (id) => {
    const m = await loadMechanism[id]();
    const solid = () => {
      let n = 0;
      m.root.traverseVisible((o) => void (o instanceof THREE.Mesh && !(o.material as THREE.Material).transparent && n++));
      return n;
    };
    m.update(0.5, 0, 0);
    m.inspect("", false);
    const closed = solid();
    m.update(0.5, 0, 1);
    m.inspect("", true);
    expect(solid()).toBeLessThan(closed);
    m.dispose();
  });
});

it("the endless turret turns its bands and leaves its brushes on the robot", async () => {
  const m = await loadMechanism["endless-turret"]();
  const base = () => m.parts.find((x) => x.id === "chassis")!.node;
  const seen = [0, 0.3, 0.9].map((p) => {
    m.update(p, 0, 1, { turns: 3, heading: 40 });
    m.root.updateMatrixWorld(true);
    const inverse = base().matrixWorld.clone().invert();
    return ["joint", "brush"].map((id) => m.parts.find((x) => x.id === id)!.node.matrixWorld.clone().premultiply(inverse).elements.slice());
  });
  expect(seen[1][0]).not.toEqual(seen[0][0]);
  for (const s of seen) s[1].forEach((v, i) => expect(v).toBeCloseTo(seen[0][1][i], 6));
  m.dispose();
});

it("the source manifest and the drawing agree about the scoring elements", () => {
  const { nominalMm, files } = JSON.parse(readFileSync("CAD_SOURCE_MANIFEST.json", "utf8")).scoringElements;
  expect(nominalMm).toEqual(BALL_MM);
  for (const piece of Object.values(PIECES)) {
    const file = files.find((f: { file: string }) => f.file.startsWith(piece.sku));
    expect([file.diameterMm, file.wallMm, file.boreMm]).toEqual([piece.cadDiameterMm, piece.wallMm, piece.holeMm]);
  }
});

it("the Mechanisms headline counts what the page lists", () => {
  expect(ARCHITECTURES).toHaveLength(22);
  expect(JSON.stringify(UI)).not.toMatch(/fifteen|пятнадцат|он бес/i);
  expect(JSON.stringify(UI)).toContain("Twenty-two mechanisms");
});
