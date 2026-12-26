import { NOTES } from "@/content/fieldnotes";
import { factsOf, ROBOTS, SEASON, teamsOf } from "@/content/robots";
import { ARCHITECTURE_IDS } from "@/content/types";
import { SLOTS, type Answers, type Choice, type Config } from "./builder";
import type { Locale } from "./i18n";

/** What real teams did, cut down to one language, so the builder does not ship the whole robot library to the browser. */
export type ProofRobot = { slug: string; name: string; team: string; season: string; has: Choice[]; cad: string; photo: number[] };
export type Proof = {
  robots: ProofRobot[];
  /** Per mechanism: which robots show it, with the caption of the group that does. */
  on: Partial<Record<Choice, { slug: string; note: string }[]>>;
  notes: Partial<Record<Choice, { text: string; team: string; url: string }[]>>;
  /** Designs published for other teams to build. */
  toBuild: { slug: string; text: string }[];
};

export function proof(lang: Locale): Proof {
  const robots = ROBOTS.map((r) => {
    const has = Object.keys(r.shows) as Choice[];
    // A robot that throws and has no sorter answers the sorting question too: with "none".
    if (r.tags.launcher !== "none" && !r.groups.some((g) => g.id === "sorting")) has.push("no-sorting");
    return {
      slug: r.slug,
      name: r.name,
      team: teamsOf(r),
      season: SEASON[r.season].name,
      has,
      cad: r.sources.cad.url,
      photo: [factsOf(r.slug).shots.front[0], factsOf(r.slug).shots.front[1]],
    };
  });
  const on: Proof["on"] = {};
  const notes: Proof["notes"] = {};
  for (const id of ARCHITECTURE_IDS) {
    on[id] = ROBOTS.flatMap((r) => {
      const group = r.groups.find((g) => r.shows[id]?.includes(g.id));
      return group ? [{ slug: r.slug, note: group.note[lang] }] : [];
    });
    notes[id] = NOTES.filter((n) => n.about.includes(id)).map((n) => ({ text: n.text[lang], team: `${n.team}${n.number ? ` ${n.number}` : ""}`, url: n.url }));
  }
  return { robots, on, notes, toBuild: ROBOTS.flatMap((r) => (r.toBuild ? [{ slug: r.slug, text: r.toBuild[lang] }] : [])) };
}

/** A first robot, or one built from what is at hand, does not have to be designed from zero. */
export const readyMade = (a: Answers, p: Proof) => (a.experience === "first" || a.budget === "low" ? p.toBuild[0] : undefined);

/** The robot that shares most mechanisms with a plan. One in common is chance, so at least two are needed. */
export function nearest(config: Config, robots: readonly ProofRobot[]) {
  const best = robots
    .map((robot) => ({ robot, same: SLOTS.filter((s) => robot.has.includes(config[s])) }))
    .filter((x) => x.same.length > 1)
    .sort((a, b) => b.same.length - a.same.length)[0];
  return best ?? null;
}
