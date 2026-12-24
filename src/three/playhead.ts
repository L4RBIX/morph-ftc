/** Shared, mutable playback state. The scrub line writes it, every scene reads it. */
export type Playhead = { p: number; explode: number; cutaway: number };
