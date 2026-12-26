import cameras from "./cameras.json";

/** Where the studio camera stood for a photograph. Robot frame, metres: x front, y left, z up. No three.js here, so pages can use it. */
export type StillCamera = { eye: [number, number, number]; at: [number, number, number]; hfov: number; size: [number, number] };
export const STILL = cameras as unknown as Record<string, StillCamera>;

/** Width of the photograph as a share of the stage's width and of its height. The smaller one counts. */
export type Fit = readonly [ofWidth: number, ofHeight: number];
/** A robot on its own: its photograph fills 90 % of the stage. */
export const alone = (slug: string): Fit => [0.9, (0.9 * STILL[slug].size[0]) / STILL[slug].size[1]];

/**
 * Two robots at one scale, whatever the shape of the stage. `box` is where each robot ends in its photograph (left, top,
 * right, bottom, from 0 to 1); `room` is the share of the stage that robots may fill, the rest belongs to the words.
 */
export function sideBySide(robots: readonly { slug: string; box: readonly number[] }[], room: Fit): Fit[] {
  const wide = robots.map((r) => stillWidth(r.slug));
  const high = robots.map((r, i) => (wide[i] * STILL[r.slug].size[1]) / STILL[r.slug].size[0]);
  // The photograph stays centred, so the side that reaches further from the middle decides. Metres.
  const across = Math.max(...robots.map((r, i) => 2 * wide[i] * Math.max(0.5 - r.box[0], r.box[2] - 0.5)));
  const up = Math.max(...robots.map((r, i) => 2 * high[i] * Math.max(0.5 - r.box[1], r.box[3] - 0.5)));
  return wide.map((w) => [(room[0] * w) / across, (room[1] * w) / up]);
}

/** Metres across the photograph at the robot. */
export function stillWidth(slug: string) {
  const { eye, at, hfov } = STILL[slug];
  return 2 * Math.tan((hfov * Math.PI) / 360) * Math.hypot(eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]);
}
