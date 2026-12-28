import { BALL_MM, pinch, rimSpeed, squeeze, type BallSize } from "./physics";

/** What the wheel is made of. */
export type Wheel = "firm" | "soft";

/**
 * How many millimetres wheel and ball may give before the bench calls it a jam. These are our own round assumptions,
 * shown on the page as such. No maker states them, and a team has to measure its own wheels and balls.
 */
export const GIVE: Record<Wheel, { wheel: number; ball: number }> = { firm: { wheel: 0, ball: 8 }, soft: { wheel: 24, ball: 8 } };

export type Shot = { squeezeMm: number; fate: "passes" | "jams" | "slips"; speed: number; spinRpm: number };

/** Outcome on the bench. `second` is the other surface: 0 for a fixed hood. Speeds are the ideal limit without slip. */
export function shot(wheel: Wheel, ball: BallSize, gapMm: number, rpm: number, second = 0, wheelMm = 96): Shot {
  const need = squeeze(BALL_MM[ball], gapMm), { wheel: w, ball: b } = GIVE[wheel];
  const fate = need === 0 ? "slips" : need > w + b ? "jams" : "passes";
  const { speed, spinRpm } = pinch(rimSpeed(rpm, wheelMm), rimSpeed(second, wheelMm), BALL_MM[ball]);
  return { squeezeMm: need, fate, speed, spinRpm };
}
