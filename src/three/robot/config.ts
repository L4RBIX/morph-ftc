import * as THREE from "three";
import type { Home } from "../Director";
import type { Wheels } from "./drive";
import { SCALE } from "./Rig";
import { STILL } from "./still";

/** What the 3D layer needs to know about each robot. Words live in src/content/robots. */
export type RobotSetup = {
  /** Panels that slide off to show the inside. */
  covers: string[];
  /** Node each group's number is pinned to. */
  pins: Record<string, string>;
  /** Mecanum wheels: front left, front right, rear left, rear right. */
  wheels?: Wheels;
};

export const SETUP: Record<string, RobotSetup> = {
  "enel-32717": {
    covers: ["PlateL", "BadgeL", "HubL", "Deck"],
    pins: { drivetrain: "Wheel1", intake: "Shaft0", feed: "Shaft2", turret: "Turret", shooter: "Shaft5", control: "HubL" },
    wheels: ["Wheel1", "Wheel3", "Wheel0", "Wheel2"],
  },
  "cicada-matrix-31678": {
    covers: ["SideL", "GuardL", "ArmL", "CheekL"],
    pins: { drivetrain: "WheelFL", intake: "Roller", feed: "Ramp", shooter: "Flywheel" },
    wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
  },
  "crabby-9384": {
    covers: ["CheekL"],
    pins: { drivetrain: "WheelFL", turret: "Bearing", lift: "Rail3", intake: "Claw", control: "Control" },
    wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
  },
};

export const modelUrl = (slug: string, fine: boolean) => `/robots/${slug}/robot-${fine ? "fine" : "std"}.glb`;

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
