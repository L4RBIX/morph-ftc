import { artemis } from "./artemis";
import { cicada } from "./cicada";
import { crabby } from "./crabby";
import { cypher } from "./cypher";
import { dinobuzz } from "./dinobuzz";
import { enel } from "./enel";
import { everybot } from "./everybot";
import { kaboom } from "./kaboom";
import { overturn } from "./overturn";
import { ri3d } from "./ri3d";
import { sideswipe } from "./sideswipe";
import { vespa } from "./vespa";
import facts from "./facts.json";
import results from "./results.json";
import type { Locale } from "@/lib/i18n";
import type { ArchitectureId } from "../types";
import { UI } from "../ui";
import { SEASON } from "./names";
import type { GroupId, Robot } from "./types";

export * from "./names";
export type * from "./types";

/** Robots with a model on the site, shelf by shelf. ENEL first. */
export const ROBOTS: Robot[] = [enel, vespa, overturn, everybot, kaboom, ri3d, dinobuzz, artemis, sideswipe, cypher, cicada, crabby];
/** Team names with their numbers. */
export const teamsOf = (r: Robot) => r.teams.map((t) => `${t.name}${t.number ? ` ${t.number}` : ""}`).join(", ");
/** Whose work this is, wherever a robot is shown. */
export const creditOf = (r: Robot, lang: Locale) => `${UI.compare.cadBy[lang].replace("{team}", teamsOf(r))}, ${SEASON[r.season].name}`;
export const robotBySlug = (slug: string) => ROBOTS.find((r) => r.slug === slug);

/** Measured on the CAD by scripts/cad, never typed. */
export type Facts = {
  mm: [number, number, number];
  parts: number;
  unique: number;
  triangles: number;
  tessellation: { linearMm: number; angularRad: number };
  web: Partial<Record<"std" | "fine", { bytes: number; triangles: number; largestErrorMm: number; draws: number }>>;
  shots: Record<string, [number, number, number]>;
  /** Edges of the robot in the side and top pictures, as shares: left, top, right, bottom. */
  outline?: Partial<Record<"side" | "top" | "front", [number, number, number, number]>>;
};
export const factsOf = (slug: string) => (facts as unknown as Record<string, Facts>)[slug];
/** Where a robot ends in its photograph, to stand two of them side by side at one scale. */
export const framed = (slug: string) => ({ slug, box: factsOf(slug).outline?.front ?? [0, 0, 1, 1] });

export type EventResult = { code: string; name: string; type: string; date: string; rank: number; record: [number, number, number]; played: number; npOPR: number | null; awards: { type: string; place: number }[] };
export type TeamResults = { team: number; name: string; season: number; retrieved: string; source: string; events: EventResult[] };
export const resultsOf = (r: Robot) => r.results.map((k) => (results as unknown as Record<string, TeamResults>)[k]).filter(Boolean);

/** A team's most recent event with a ranking. */
export function latestOf(key: string): { event: EventResult; source: string } | null {
  const t = (results as unknown as Record<string, TeamResults>)[key];
  const event = t?.events.filter((e) => e.rank).sort((a, b) => b.date.localeCompare(a.date))[0];
  return event ? { event, source: t.source } : null;
}

/** The robot that explains a mechanism most clearly comes first; the others follow in the usual order. */
const LEAD: Partial<Record<ArchitectureId, string>> = {
  "fixed-shooter": "cicada-matrix-31678",
  "adjustable-hood": "artemis-19705",
  "roller-intake": "vespa-19705",
  "flower-intake": "overturn-16095",
  mecanum: "overturn-16095",
  swerve: "sideswipe-24310",
};
/** Real robots that show an architecture, and which of their mechanisms to look at. */
export const showing = (id: ArchitectureId) =>
  ROBOTS.flatMap((r) => {
    const groups = r.shows[id];
    return groups ? [{ robot: r, groups: groups as GroupId[] }] : [];
  }).sort((a, b) => Number(b.robot.slug === LEAD[id]) - Number(a.robot.slug === LEAD[id]));
