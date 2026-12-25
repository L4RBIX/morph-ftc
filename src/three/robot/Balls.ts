import * as THREE from "three";
import type { BallKind } from "./moves/common";

/** Scoring elements, scene units. POLLEN 2.8 in and NECTAR 3.6 in (BIOBUZZ manual 9.8), DECODE artifacts 5 in. */
const LOOK: Record<BallKind, { r: number; color: string; hole: number }> = {
  pollen: { r: 0.3556, color: "#e3ab12", hole: 0.051 },
  nectar: { r: 0.4572, color: "#1f4f9e", hole: 0.076 },
  purple: { r: 0.635, color: "#6a3fa8", hole: 0.115 },
  green: { r: 0.635, color: "#2f8f4b", hole: 0.115 },
};
const HOLES: THREE.Vector3[] = [];
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) HOLES.push(new THREE.Vector3(x, y, z).normalize());

/** Perforated balls, shared geometry per kind. */
export class Balls {
  readonly root = new THREE.Group();
  private trash: { dispose(): void }[] = [];

  constructor(kinds: readonly BallKind[]) {
    const made = new Map<BallKind, () => THREE.Group>();
    for (const kind of kinds) {
      if (!made.has(kind)) {
        const { r, color, hole } = LOOK[kind];
        const skin = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 });
        const dark = new THREE.MeshStandardMaterial({ color: "#17130a", roughness: 0.9 });
        const ball = new THREE.SphereGeometry(r, 40, 28);
        const disc = new THREE.CircleGeometry(hole, 18);
        this.trash.push(skin, dark, ball, disc);
        const o = new THREE.Object3D();
        const at = HOLES.map((h) => {
          o.position.copy(h).multiplyScalar(r * 1.0015);
          o.lookAt(h.x * 9, h.y * 9, h.z * 9);
          o.updateMatrix();
          return o.matrix.clone();
        });
        made.set(kind, () => {
          const g = new THREE.Group();
          const holes = new THREE.InstancedMesh(disc, dark, at.length);
          at.forEach((m, i) => holes.setMatrixAt(i, m));
          this.trash.push(holes);
          g.add(new THREE.Mesh(ball, skin), holes);
          return g;
        });
      }
      this.root.add(made.get(kind)!());
    }
  }

  hide() {
    for (const c of this.root.children) c.visible = false;
  }

  /** `at` in metres, body space. Balls roll as far as they travel. */
  show(i: number, at: THREE.Vector3, size: number) {
    const b = this.root.children[i];
    if (!b) return;
    b.visible = size > 0.02;
    b.position.copy(at);
    b.scale.setScalar(size * 0.1);
    b.rotation.z = -at.x * 14 + at.y * 9;
  }

  dispose() {
    this.trash.forEach((t) => t.dispose());
  }
}
