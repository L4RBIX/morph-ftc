import type { Family } from "@/content/types";
import * as enel from "./enel";
import * as cicada from "./cicada";
import * as crabby from "./crabby";
import * as overturn from "./overturn";
import * as vespa from "./vespa";
import * as artemis from "./artemis";
import * as cypher from "./cypher";
import * as everybot from "./everybot";
import * as sideswipe from "./sideswipe";
import * as ri3d from "./ri3d";
import * as dinobuzz from "./dinobuzz";
import * as kaboom from "./kaboom";
import type { Motion, RobotSetup } from "./common";

const ALL: Record<string, { setup: RobotSetup; motion: Motion }> = {
  "enel-32717": enel,
  "cicada-matrix-31678": cicada,
  "crabby-9384": crabby,
  "overturn-16095": overturn,
  "vespa-19705": vespa,
  "artemis-19705": artemis,
  "cypher-23511": cypher,
  "everybot-118": everybot,
  "sideswipe-24310": sideswipe,
  "ri3d-19705": ri3d,
  "dino-buzz-27572": dinobuzz,
  "kaboom-25153": kaboom,
};
const pick = <K extends "setup" | "motion">(k: K) => Object.fromEntries(Object.entries(ALL).map(([slug, r]) => [slug, r[k]])) as Record<string, (typeof ALL)[string][K]>;
export const SETUP = pick("setup");
export const MOTIONS = pick("motion");

/**
 * Where the five stages of each mechanism family fall in a robot's own cycle, so a real robot can stand next to a
 * concept model. Drivetrains run their own manoeuvre instead, see drive.ts.
 */
export const FAMILY_SPAN: Record<Exclude<Family, "drivetrain">, readonly number[]> = {
  aiming: [0.4, 0.42, 0.55, 0.64, 0.7, 1],
  shooter: [0.4, 0.42, 0.55, 0.64, 0.7, 1],
  intake: [0, 0.03, 0.06, 0.1, 0.24, 0.38],
  sorting: [0, 0.06, 0.12, 0.18, 0.28, 0.38],
  feeding: [0, 0.14, 0.34, 0.6, 0.72, 0.92],
};
/** Family progress to robot progress. */
export function spanned(at: number, span: readonly number[] | null) {
  const p = Math.min(1, Math.max(0, at));
  if (!span) return p;
  const i = Math.min(4, Math.floor(p * 5));
  return span[i] + (span[i + 1] - span[i]) * (p * 5 - i);
}
