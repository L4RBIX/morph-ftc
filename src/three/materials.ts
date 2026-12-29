import * as THREE from "three";
import { pieceMaterial } from "./gamePieces";

/**
 * Shared finishes. The concept rig uses satin anodized plates and machined edges.
 * Authentic robots keep their own calibrated CAD finishes.
 */
const make = (color: string, roughness: number, metalness: number, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...extra });

export type Finish = ReturnType<typeof createFinishes>;

export function createFinishes() {
  return {
    frame: make("#303337", 0.34, 0.54),
    brass: make("#e6cf88", 0.3, 0.78),
    brushed: make("#cdd0d1", 0.36, 0.79),
    gunmetal: make("#656970", 0.28, 0.72),
    housing: make("#26272a", 0.55, 0.12),
    rubber: make("#212123", 0.68, 0.01),
    pollen: pieceMaterial("pollen"),
    nectarRed: pieceMaterial("nectarRed"),
    nectarBlue: pieceMaterial("nectarBlue"),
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
