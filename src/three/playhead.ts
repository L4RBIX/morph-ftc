/** Shared, mutable playback state. The scrub line writes it, every scene reads it. */
export type Playhead = { p: number; explode: number; cutaway: number };

/**
 * Asks every mounted scene for one frame. The 3D module plugs itself in when it
 * loads, so pages can hold a player without shipping Three.js up front.
 */
let draw = () => {};
export const requestDraw = () => draw();
export const onRequestDraw = (fn: () => void) => {
  draw = fn;
};
