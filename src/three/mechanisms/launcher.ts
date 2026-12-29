import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { POLLEN_R, type Kit, type XYZ } from "../parts";

const DEG = Math.PI / 180;
export const RIM = 0.48;
export const AXIS = 0.78;
// At zero servo offset the moving lip is 138° around the shaft, hence a 48° tangent.
export const RELEASE = 138 * DEG;
export const HOOD_MIN = -24 * DEG;
type Node = THREE.Object3D;

export function put<T extends Node>(parent: Node, object: T, x: number, y: number, z: number) {
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

/** Batch only rigid hardware. Moving and cutaway assemblies stay separate. */
export function rigid(k: Kit, g: THREE.Group) {
  const byMaterial = new Map<THREE.Material, THREE.Mesh[]>();
  for (const o of g.children) {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || Array.isArray(o.material)) continue;
    const same = byMaterial.get(o.material) ?? [];
    same.push(o);
    byMaterial.set(o.material, same);
  }
  for (const [material, meshes] of byMaterial) {
    if (meshes.length < 2) continue;
    const inputs = meshes.map((mesh) => {
      mesh.updateMatrix();
      const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      return geo.applyMatrix4(mesh.matrix);
    });
    const merged = mergeGeometries(inputs);
    inputs.forEach((geo) => geo.dispose());
    if (merged) {
      g.remove(...meshes);
      meshes.forEach((m) => k.release(m.geometry));
      g.add(k.mesh(merged, material));
    }
  }
  return g;
}

function curve(k: Kit, r: number, thickness: number, depth: number, start: number, end: number, mat: THREE.Material) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, r, start * DEG, end * DEG, false);
  shape.absarc(0, 0, r + thickness, end * DEG, start * DEG, true);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 24 });
  geo.translate(0, 0, -depth / 2);
  return k.mesh(geo, mat);
}

function radial(k: Kit, r: number, angle: number, mat: THREE.Material) {
  const strut = k.plate(
    [
      [0, -0.095],
      [r, -0.044],
      [r, 0.044],
      [0, 0.095],
    ],
    0.027,
    mat,
    [
      [0, 0, 0.05],
      [r * 0.32, 0, 0.035],
      [r * 0.52, 0, 0.028],
      [r * 0.72, 0, 0.022],
    ],
  );
  strut.rotation.z = angle * DEG;
  return strut;
}

/** Removable bearing carrier. The A-shaped opening exposes the tire and its shaft. */
function carrier(k: Kit) {
  return k.plate(
    [
      [-0.38, 0],
      [-0.11, 0.88],
      [-0.06, 0.93],
      [0.06, 0.93],
      [0.12, 0.88],
      [0.46, 0],
      [0.29, 0],
      [0.05, 0.54],
      [-0.04, 0.54],
      [-0.22, 0],
    ],
    0.038,
    k.m.brushed,
    [
      [0, AXIS, 0.094],
      [-0.23, 0.21, 0.033],
      [0.29, 0.21, 0.033],
      [0, 0.61, 0.025],
    ],
  );
}

export type Launcher = { body: THREE.Group; wheel: THREE.Group; hood: THREE.Group; muzzle: THREE.Vector3 };

/**
 * A 96 mm wheel with a concentric guide. The adjustable version uses a 35° sliding
 * segment and a stationary inlet behind it. Guide and shaft dimensions are nominal
 * contact surfaces, without assuming a deformation curve for the tread.
 */
export function launcher(k: Kit, cover: (m: THREE.Mesh) => THREE.Mesh, scale = 1, ball = POLLEN_R, adjustable = false, motorSide = -1): Launcher {
  const radius = ball / scale,
    half = Math.max(0.5, radius + 0.13);
  const body = new THREE.Group();
  const wheel = put(body, new THREE.Group(), 0, AXIS, 0);
  const hood = put(body, new THREE.Group(), 0, AXIS, 0);
  const pathRadius = RIM + radius,
    liner = pathRadius + radius;
  body.userData.pathRadius = pathRadius;

  // Rubber rings and turned inertia plates on the same shaft.
  for (const s of [-1, 1]) {
    put(wheel, k.bar(0.168, RIM, k.m.rubber, 64), 0, 0, s * 0.09);
    put(wheel, k.disc(0.409, 0.041, k.m.brushed, 0.06, 8), 0, 0, s * 0.201);
    put(wheel, k.disc(0.154, 0.021, k.m.brass, 0.055), 0, 0, s * 0.25);
    if (scale === 1) {
      wheel.add(
        k.socketSet(
          Array.from({ length: 4 }, (_, i): XYZ => {
            const a = (i * Math.PI) / 2;
            return [Math.cos(a) * 0.105, Math.sin(a) * 0.105, s * 0.2725];
          }),
          s > 0 ? 1 : -1,
        ),
      );
    } else {
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        put(wheel, k.bar(0.03, 0.026, k.m.gunmetal), Math.cos(a) * 0.105, Math.sin(a) * 0.105, s * 0.271);
      }
    }
    const plate = carrier(k);
    put(body, s > 0 ? cover(plate) : plate, 0, 0, s * half);
    put(body, k.bar(0.068, 0.094, k.m.gunmetal, 32), 0, AXIS, s * half);
    put(body, k.bar(0.075, 0.067, k.m.brushed, 32), 0, AXIS, s * half);
    for (const x of [-0.3, 0.37]) {
      put(body, k.box(0.16, 0.062, 0.114, k.m.gunmetal), x, 0.031, s * half);
      put(body, k.bar(0.04, 0.035, k.m.brass), x, 0.044, s * (half + 0.063));
    }
    put(body, k.bar(0.042, 0.075, k.m.brass, 24), 0, AXIS, s * (half + 0.069));
  }
  put(wheel, k.bar(2 * half + 0.25, 0.047, k.m.brushed), 0, 0, 0);
  const motor = put(body, k.motor(0.79, 0.18), 0, AXIS, motorSide * (half + 0.334));
  if (motorSide > 0) motor.rotation.y = Math.PI;
  put(body, k.bar(0.065, 0.14, k.m.gunmetal, 32), 0, AXIS, motorSide * (half + 0.09));

  // The inlet runs outside the sliding guide, so they overlap without a crossing.
  const start = adjustable ? 138 : 145;
  const end = adjustable ? 173 : 180;
  const span = 2 * (half - 0.084);
  put(hood, curve(k, liner, 0.035, span, start, end, k.m.gunmetal), 0, 0, 0);
  if (adjustable) {
    put(body, curve(k, liner + 0.044, 0.028, span - 0.08, 146, 180, k.m.brushed), 0, AXIS, 0);
  }
  put(body, k.box(0.04, AXIS, span, k.m.brushed), -liner - (adjustable ? 0.064 : 0.02), AXIS / 2, 0);
  for (const s of [-1, 1]) {
    const z = s * (half - 0.078);
    put(hood, curve(k, liner, 0.096, 0.055, start, end, k.m.brass), 0, 0, z);
    if (adjustable) put(body, curve(k, liner + 0.044, 0.052, 0.035, 146, 180, k.m.frame), 0, AXIS, s * (half - 0.148));
    // Load passes back to a bearing around the flywheel axle.
    const armAngle = start + 9;
    const arm = radial(k, liner + 0.07, armAngle, k.m.gunmetal);
    put(hood, s > 0 ? cover(arm) : arm, 0, 0, z);
    for (const a of [start + 3, armAngle, end - 3]) {
      const r = liner + 0.051;
      put(hood, k.bar(0.035, 0.028, k.m.brushed), r * Math.cos(a * DEG), r * Math.sin(a * DEG), s * (half - 0.042));
    }
    put(body, k.box(0.064, AXIS, 0.049, k.m.frame), -liner - (adjustable ? 0.064 : 0.02), AXIS / 2, s * (half - 0.087));
  }
  if (adjustable) {
    // Coaxial output gear on a sleeve, driven by the pinion carried by the servo.
    put(hood, k.gear(0.219, 36, 0.048, k.m.brass, 0.052, 6), 0, 0, half + 0.121);
  }
  // Runners bridge the ends of the side plates across the ring or test fixture.
  for (const s of [-1, 1]) {
    put(body, k.box(liner + 0.64, 0.068, 0.115, k.m.frame), -liner / 2 + 0.21, -0.021, s * half);
    put(body, k.box(liner + 0.64, 0.022, 0.126, k.m.brushed), -liner / 2 + 0.21, 0.01, s * half);
  }
  rigid(k, body);
  rigid(k, wheel);
  rigid(k, hood);
  const contact = new THREE.Group();
  contact.visible = false;
  contact.userData.loose = true;
  contact.name = "contact";
  for (const r of [RIM, liner]) put(contact, k.mesh(new THREE.SphereGeometry(0.026, 12, 8), k.m.touch), r, 0, 0);
  put(body, contact, 0, AXIS, 0);
  body.scale.setScalar(scale);
  return { body, wheel, hood, muzzle: new THREE.Vector3(-0.1, AXIS + pathRadius, 0) };
}

export const PINION_X = 0.365;
export function hoodDrive(k: Kit) {
  const mount = new THREE.Group();
  put(mount, k.box(0.35, 0.2, 0.3, k.m.housing), 0.065, 0, -0.21);
  put(mount, k.box(0.43, 0.2, 0.035, k.m.gunmetal), 0.065, 0, -0.092);
  put(mount, k.bar(0.134, 0.05, k.m.brushed, 24), 0, 0, -0.039);
  for (const dx of [-0.137, 0.266]) {
    put(mount, k.box(0.055, AXIS, 0.06, k.m.brushed), dx, -AXIS / 2, -0.116);
    put(mount, k.bar(0.033, 0.026, k.m.brass), dx, 0, -0.058);
  }
  rigid(k, mount);
  const pinion = put(mount, k.gear(PINION_X - 0.219, 24, 0.048, k.m.gunmetal, 0.03, 5), 0, 0, 0);
  return { mount, pinion };
}
