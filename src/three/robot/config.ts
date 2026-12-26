import * as THREE from "three";
import type { Home } from "../Director";
import models from "./models.json";
import { SCALE } from "./Rig";
import { STILL, type Fit } from "./still";

type Model = { v: string; bytes: number };
/** Address of a model, with its version so that browsers may keep it for good. Null when there is no such detail level. */
export function modelUrl(slug: string, level: "std" | "fine"): string | null {
  const m = (models as Record<string, Partial<Record<string, Model>>>)[slug]?.[level];
  return m ? `/robots/${slug}/robot-${level}.glb?v=${m.v}` : null;
}

const toScene = ([x, y, z]: [number, number, number]) => new THREE.Vector3(x, z, -y).multiplyScalar(SCALE);

/** Puts the live robot exactly where its photograph shows it, for any canvas size. */
export function stillHome(slug: string, [ofWidth, ofHeight]: Fit): Home {
  const still = STILL[slug];
  return {
    eye: toScene(still.eye),
    at: toScene(still.at),
    fov: (w, h) => {
      const wide = Math.min(w * ofWidth, h * ofHeight);
      return THREE.MathUtils.radToDeg(2 * Math.atan(((Math.tan(THREE.MathUtils.degToRad(still.hfov / 2)) / (wide / 2)) * h) / 2));
    },
  };
}
