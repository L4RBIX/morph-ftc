import * as THREE from "three";
import type { Home } from "../Director";
import models from "./models.json";
import { SCALE } from "./Rig";
import { STILL } from "./still";

type Model = { v: string; bytes: number };
/** Address of a model, with its version so that browsers may keep it for good. Null when there is no such detail level. */
export function modelUrl(slug: string, level: "std" | "fine"): string | null {
  const m = (models as Record<string, Partial<Record<string, Model>>>)[slug]?.[level];
  return m ? `/robots/${slug}/robot-${level}.glb?v=${m.v}` : null;
}

/** Share of the frame a photograph may fill. The CSS of the still uses the same number. */
export const STILL_FIT = 0.9;
const toScene = ([x, y, z]: [number, number, number]) => new THREE.Vector3(x, z, -y).multiplyScalar(SCALE);

/** Puts the live robot exactly where its photograph shows it, for any canvas size. */
export function stillHome(slug: string, size: number): Home {
  const still = STILL[slug];
  const aspect = still.size[0] / still.size[1];
  return {
    eye: toScene(still.eye),
    at: toScene(still.at),
    fov: (w, h) => {
      const wide = Math.min(w * STILL_FIT, h * STILL_FIT * aspect) * size;
      return THREE.MathUtils.radToDeg(2 * Math.atan(((Math.tan(THREE.MathUtils.degToRad(still.hfov / 2)) / (wide / 2)) * h) / 2));
    },
  };
}
