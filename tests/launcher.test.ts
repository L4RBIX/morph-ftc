import { expect, it } from "vitest";
import * as THREE from "three";
import { AdjustableHood, DualTurret, type Shooter } from "@/three/mechanisms/shooters";
import { SingleTurret, EndlessTurret, FixedShooter } from "@/three/mechanisms/aiming";
import { POLLEN_R, NECTAR_R } from "@/three/parts";

/** Distances to the actual triangles, sampled at one-percent increments.
 * The two contact dots and the camera overlay are annotations, not solids. */
function clearance(m: Shooter, hood: number, second = false) {
  const r = second ? NECTAR_R : POLLEN_R;
  const ball = m.root.getObjectByName(second ? "nectar" : "pollen")!;
  const tri = new THREE.Triangle(),
    closest = new THREE.Vector3(),
    c = new THREE.Vector3();
  const bounds = new THREE.Box3();
  let worst = 0,
    note = "";
  for (let i = 0; i <= 100; i++) {
    m.update(i / 100, 0, 0, { hood });
    m.root.updateMatrixWorld(true);
    if (!ball.visible) continue;
    ball.getWorldPosition(c);
    m.root.traverseVisible((o) => {
      if (!(o instanceof THREE.Mesh) || o.parent === ball || o.userData.loose || o.parent?.userData.loose) return;
      if (bounds.setFromObject(o).distanceToPoint(c) > r) return;
      const pos = o.geometry.getAttribute("position");
      const idx = o.geometry.index;
      for (let j = 0; j < (idx?.count ?? pos.count); j += 3) {
        tri.a.fromBufferAttribute(pos, idx?.getX(j) ?? j).applyMatrix4(o.matrixWorld);
        tri.b.fromBufferAttribute(pos, idx?.getX(j + 1) ?? j + 1).applyMatrix4(o.matrixWorld);
        tri.c.fromBufferAttribute(pos, idx?.getX(j + 2) ?? j + 2).applyMatrix4(o.matrixWorld);
        const depth = r - tri.closestPointToPoint(c, closest).distanceTo(c);
        if (depth > worst) {
          worst = depth;
          note = `p=${i / 100}, ${closest.toArray().map((x) => x.toFixed(2))}, ${o.material.color.getHexString()}, ${o.parent?.name}, ${o.geometry.type}`;
        }
      }
    });
  }
  m.dispose();
  expect(worst * 100, note).toBeLessThan(0.25);
}

it.each([-24, -12, 0, 7])("concentric guide clears the shot at %d° offset", (hood) => clearance(new AdjustableHood(), hood));
it("keeps the stationary feed clear of both ring bearings", () => {
  clearance(new SingleTurret(), 7);
  clearance(new EndlessTurret(), 7);
});
it("keeps the chassis launcher open", () => clearance(new FixedShooter(), 7));
it.each([false, true])("checks the dedicated second lane %s", (second) => clearance(new DualTurret(), 7, second));
