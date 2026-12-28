import { NOTES } from "@/content/fieldnotes";
import { factsOf, ROBOTS, SEASON, teamsOf } from "@/content/robots";
import { ARCHITECTURE_IDS } from "@/content/types";
import type { Choice } from "./builder";
import type { Locale } from "./i18n";
import type { Proof } from "./match";

/** What the robot library says about each choice of the builder, in one language. */
export function proof(lang: Locale): Proof {
  const robots = ROBOTS.map((r) => {
    const has = Object.keys(r.shows) as Choice[];
    // A robot that throws and has no sorter answers the sorting question too: with "none".
    if (r.tags.launcher !== "none" && r.profile.sorting === "none") has.push("no-sorting");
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
  return { robots, on, notes, toBuild: ROBOTS.flatMap((r) => (r.toBuild ? [{ slug: r.slug, text: r.toBuild[lang], launch: r.profile.launch, motors: r.motors }] : [])) };
}
