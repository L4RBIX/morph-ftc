import * as THREE from "three";
import type { Home } from "../Director";
import type { Gears, Wheels } from "./drive";
import models from "./models.json";
import { SCALE } from "./Rig";
import { STILL } from "./still";

/** What the 3D layer needs to know about each robot. Words live in src/content/robots. */
export type RobotSetup = {
  /** Where the section plane stops, metres to the left of the middle. */
  cut: number;
  /** When the drivetrain is on show: what covers the left wheels, and the plane that clears it away. */
  covers: { nodes: readonly string[]; cut: number };
  /** Node each group's number is pinned to. */
  pins: Record<string, string>;
  /** Mecanum wheels: front left, front right, rear left, rear right. */
  wheels?: Wheels;
  /** Shafts that turn with a wheel: node, wheel index, turns per wheel turn. */
  gears?: Gears;
};

export const SETUP: Record<string, RobotSetup> = {
  "enel-32717": {
    cut: 0.045,
    covers: { nodes: ["PlateL", "BadgeL"], cut: 0.162 },
    pins: { drivetrain: "Wheel1", intake: "Shaft0", feed: "Shaft2", turret: "Turret", shooter: "Shaft5", control: "HubL" },
    wheels: ["Wheel1", "Wheel3", "Wheel0", "Wheel2"],
  },
  "cicada-matrix-31678": {
    cut: 0.1,
    covers: { nodes: ["GuardL"], cut: 0.162 },
    pins: { drivetrain: "WheelFL", intake: "Roller", feed: "Ramp", shooter: "Flywheel" },
    wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
  },
  "crabby-9384": {
    cut: 0.045,
    covers: { nodes: [], cut: 1 },
    pins: { drivetrain: "WheelFL", turret: "Bearing", lift: "Rail3", claw: "Claw", control: "Control" },
    wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
  },
  // Belts counted in the CAD: 16T on the motor to 80T, then 30T to 50T on the wheel.
  "overturn-16095": {
    cut: 0.046,
    covers: { nodes: ["PlateL"], cut: 0.18 },
    pins: { drivetrain: "WheelFL", intake: "Roller1", arm: "Arm", feed: "Feed2", shooter: "Flywheel", control: "Camera" },
    wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
    gears: [["JackFL", 0, 5 / 3], ["JackFR", 1, 5 / 3], ["JackRL", 2, 5 / 3], ["JackRR", 3, 5 / 3], ["PinFL", 0, 25 / 3], ["PinFR", 1, 25 / 3], ["PinRL", 2, 25 / 3], ["PinRR", 3, 25 / 3]],
  },
  // Belts counted in the CAD: 16T on the motor to 80T, then 20T to 52T on the wheel.
  "vespa-19705": {
    cut: 0.0362,
    covers: { nodes: ["PlateL"], cut: 0.168 },
    pins: { drivetrain: "WheelFL", intake: "Roller", flap: "Flap", sorting: "BigWheel", feed: "UpperR", turret: "Turret", shooter: "FlyL", control: "HubL" },
    wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"],
    gears: [["JackFL", 0, 2.6], ["JackFR", 1, 2.6], ["JackRL", 2, 2.6], ["JackRR", 3, 2.6], ["PinFL", 0, 13], ["PinFR", 1, 13], ["PinRL", 2, 13], ["PinRR", 3, 13]],
  },
};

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
