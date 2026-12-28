import * as THREE from "three";

/**
 * Shared finishes. The first block repeats the PBR values stored in the ENEL
 * model so concept mechanisms and the real robot read as one family.
 */
const make = (color: string, roughness: number, metalness: number, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...extra });

export type Finish = ReturnType<typeof createFinishes>;

export function createFinishes() {
  return {
    frame: make("#1a1a1b", 0.4, 0.4),
    brass: make("#e6cf88", 0.3, 0.78),
    brushed: make("#bcc0c0", 0.3, 0.75),
    gunmetal: make("#53585a", 0.34, 0.6),
    housing: make("#26272a", 0.55, 0.12),
    rubber: make("#1b1c1e", 0.72, 0.02),
    pollen: make("#e3ab12", 0.42, 0, { clearcoat: 0.25, clearcoatRoughness: 0.4 }),
    nectarRed: make("#b3271e", 0.42, 0, { clearcoat: 0.25, clearcoatRoughness: 0.4 }),
    nectarBlue: make("#1f4f9e", 0.42, 0, { clearcoat: 0.25, clearcoatRoughness: 0.4 }),
    hole: make("#17130a", 0.9, 0),
    clear: make("#dfe6e6", 0.12, 0, { transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
    lens: make("#0c1020", 0.08, 0.3, { clearcoat: 1 }),
    /** Where a ball is being held. Shines through, so it can be seen inside a wheel. */
    touch: new THREE.MeshBasicMaterial({ color: "#e0a63a", depthTest: false }),
    signalSolid: make("#c8963c", 0.4, 0.3),
    cable: make("#8f2a22", 0.6, 0),
    boundary: new THREE.MeshBasicMaterial({ color: "#c8963c", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
    signal: new THREE.MeshBasicMaterial({ color: "#c8963c", transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }),
  };
}
