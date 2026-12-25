import cameras from "./cameras.json";

/** Where the studio camera stood for a photograph. Robot frame, metres: x front, y left, z up. No three.js here, so pages can use it. */
export type StillCamera = { eye: [number, number, number]; at: [number, number, number]; hfov: number; size: [number, number] };
export const STILL = cameras as unknown as Record<string, StillCamera>;

/** Metres across the photograph at the robot. Two stages use it to show one common scale. */
export function stillWidth(slug: string) {
  const { eye, at, hfov } = STILL[slug];
  return 2 * Math.tan((hfov * Math.PI) / 360) * Math.hypot(eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]);
}
