import { nearestTurn, withinTravel, wrap180 } from "./physics";

/** Steps of one run, and how far a turret can turn in one step. A full turn takes an eighth of the run: our choice, for show. */
const STEPS = 480;
const PER_STEP = (360 * 8) / STEPS;
/** Closer than this counts as facing the target. */
const FACING = 3;

export type Run = {
  /** Turret against robot, degrees, at every step. Not wrapped: past 360 it has really gone round more than once. */
  angle: Float32Array;
  facing: boolean[];
  /** Times it had to give up a heading and go round the other way. */
  unwinds: number;
  /** Share of the run in which it does not face the target. */
  lost: number;
};

/** How far the robot has turned at moment p, degrees. It starts and ends at rest. */
export const robotTurn = (p: number, turns: number) => {
  const t = Math.min(1, Math.max(0, (p - 0.05) / 0.9));
  return turns * 360 * t * t * (3 - 2 * t);
};

/**
 * The robot turns on the spot by `turns`, the target stands still. `travel` is the whole travel of the turret,
 * half to each side; null means it has no stops. `fixed` means there is no turret at all.
 */
export function follow(turns: number, travel: number | null, target = 0): Run {
  const angle = new Float32Array(STEPS + 1), facing: boolean[] = [];
  const half = travel === null ? Infinity : travel / 2;
  let at = travel === null ? wrap180(target) : (withinTravel(0, target, -half, half) ?? 0), unwinds = 0, last = at;
  for (let i = 0; i <= STEPS; i++) {
    const heading = target - robotTurn(i / STEPS, turns);
    const want = travel === null ? nearestTurn(at, heading) : withinTravel(last, heading, -half, half);
    if (want !== null) {
      // The place to go to jumped by about a whole turn: the stop is in the way.
      if (Math.abs(want - last) > 180) unwinds++;
      last = want;
    } else {
      // Blind sector: wait at the nearer stop.
      last = Math.sign(last || 1) * half;
    }
    if (i) at += Math.min(PER_STEP, Math.max(-PER_STEP, last - at));
    angle[i] = at;
    facing.push(Math.abs(wrap180(at - heading)) < FACING);
  }
  return { angle, facing, unwinds, lost: facing.filter((f) => !f).length / facing.length };
}

export const stepOf = (p: number) => Math.min(STEPS, Math.max(0, p * STEPS));
export function angleAt(run: Run, p: number) {
  const s = stepOf(p), i = Math.floor(s), f = s - i;
  return run.angle[i] + ((run.angle[i + 1] ?? run.angle[i]) - run.angle[i]) * f;
}
export const facingAt = (run: Run, p: number) => run.facing[Math.round(stepOf(p))];
