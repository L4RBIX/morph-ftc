/** Shared, mutable playback state. The scrub line writes it, every scene reads it. */
export type Playhead = { p: number; explode: number; cutaway: number; highlight?: string; panelOff?: boolean; tune?: Tune };

/** Settings a visitor can change on a mechanism, by name. Both sides of a comparison read the same ones. */
export type Tune = Readonly<Record<string, number>>;

/**
 * Asks every mounted scene for one frame. The 3D module plugs itself in when it
 * loads, so pages can hold a player without shipping Three.js up front.
 */
let draw = () => {};
export const requestDraw = () => draw();
export const onRequestDraw = (fn: () => void) => {
  draw = fn;
};
