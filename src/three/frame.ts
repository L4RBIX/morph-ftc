import * as THREE from "three";
import type { Mechanism } from "./parts";

/** Width by height of the stills. A narrower canvas keeps this whole width, so still and live model line up. */
export const SHAPE = 4 / 3;
const LENS = Math.tan(THREE.MathUtils.degToRad(12));
/** Share of the frame a mechanism may fill, across and up. The name stands right above it, so there is more room there. */
const FILL = { x: 0.95, y: 0.86 };
const MOMENTS = 24;

/** In the mechanism's own axes. `lens` is the tangent of half the angle of view, for a frame of the shape above. */
export type Frame = { eye: THREE.Vector3; at: THREE.Vector3; lens: number };

/** How far to move so that lo..hi fits in -half..half. As little as possible, or to the middle if it cannot fit. */
const slide = (lo: number, hi: number, half: number) => (hi - lo > 2 * half ? (hi + lo) / 2 : Math.max(0, hi - half) + Math.min(0, lo + half));

/**
 * Keeps a mechanism in the picture through its whole cycle, with the way it drives and the balls it meets.
 * Starts from the view chosen by hand, moves aside only as far as needed, and widens the lens if that is not enough.
 * Leaves the mechanism in its last pose, so call it before the first draw.
 */
export function frame(mech: Mechanism, scale: number): Frame {
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(...mech.view.camera);
  camera.lookAt(...mech.view.target);
  camera.updateMatrixWorld();
  const at = new THREE.Vector3(...mech.view.target);
  const far = camera.position.distanceTo(at);

  const solids: { corners: THREE.Vector3[]; round: THREE.Sphere }[] = [];
  const toView = new THREE.Matrix4();
  for (let i = 0; i <= MOMENTS; i++) {
    mech.update(i / MOMENTS, 0, 0);
    mech.root.updateMatrixWorld(true);
    mech.root.traverseVisible((o) => {
      if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o.userData.loose || o.parent?.userData.loose) return;
      const geo = o.geometry as THREE.BufferGeometry;
      if (!geo.boundingBox) geo.computeBoundingBox();
      if (!geo.boundingSphere) geo.computeBoundingSphere();
      toView.multiplyMatrices(camera.matrixWorldInverse, o.matrixWorld);
      const { min, max } = geo.boundingBox!;
      const corners = Array.from({ length: 8 }, (_, n) => new THREE.Vector3(n & 1 ? max.x : min.x, n & 2 ? max.y : min.y, n & 4 ? max.z : min.z).applyMatrix4(toView));
      solids.push({ corners, round: geo.boundingSphere!.clone().applyMatrix4(toView) });
    });
  }
  /** Smallest and largest tangent along one axis of the picture, seen from an eye moved by `by`. */
  const reach = (axis: "x" | "y", by: number) => {
    let lo = Infinity, hi = -Infinity;
    for (const { corners, round } of solids) {
      const all = corners.map((c) => (c[axis] - by) / -c.z);
      const middle = round.center[axis] - by, depth = -round.center.z;
      // A turned box reaches past a round part, a sphere reaches past a long one. The smaller of the two is right for both.
      lo = Math.min(lo, Math.max(Math.min(...all), (middle - round.radius) / depth));
      hi = Math.max(hi, Math.min(Math.max(...all), (middle + round.radius) / depth));
    }
    return [lo, hi] as const;
  };

  const base = LENS / scale;
  const fit = (axis: "x" | "y", half: number) => {
    let by = 0;
    // Near parts move faster across the picture than far ones, so one step is not enough.
    for (let i = 0; i < 4; i++) by += slide(...reach(axis, by), half) * far;
    const [lo, hi] = reach(axis, by);
    return { by, wide: Math.max(hi, -lo) / half };
  };
  const x = fit("x", base * SHAPE * FILL.x), y = fit("y", base * FILL.y);
  const move = new THREE.Vector3(x.by, y.by, 0).applyQuaternion(camera.quaternion);
  return { eye: camera.position.clone().add(move), at: at.add(move), lens: base * Math.max(1, x.wide, y.wide) };
}
