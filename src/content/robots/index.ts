import { cicada } from "./cicada";
import { crabby } from "./crabby";
import { enel } from "./enel";
import { overturn } from "./overturn";
import { vespa } from "./vespa";
import facts from "./facts.json";
import results from "./results.json";
import type { ArchitectureId } from "../types";
import type { GroupId, Robot } from "./types";

export * from "./names";
export type * from "./types";

/** Robots with a model on the site. ENEL first, then by season, newest first. */
export const ROBOTS: Robot[] = [enel, vespa, overturn, cicada, crabby];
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
};
export const factsOf = (slug: string) => (facts as unknown as Record<string, Facts>)[slug];

export type EventResult = { code: string; name: string; type: string; date: string; rank: number; record: [number, number, number]; played: number; npOPR: number | null; awards: { type: string; place: number }[] };
export type TeamResults = { team: number; name: string; season: number; retrieved: string; source: string; events: EventResult[] };
export const resultsOf = (r: Robot) => r.results.map((k) => (results as unknown as Record<string, TeamResults>)[k]).filter(Boolean);

/** Real robots that show an architecture, and which of their mechanisms to look at. */
export const showing = (id: ArchitectureId) =>
  ROBOTS.flatMap((r) => {
    const groups = r.shows[id];
    return groups ? [{ robot: r, groups: groups as GroupId[] }] : [];
  });
